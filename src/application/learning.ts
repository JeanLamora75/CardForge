import type { GameId } from "../catalog.ts";
import type { TransitionResult } from "../core/game-engine.ts";

export type PlayableLearningGame = Extract<GameId, "clear-the-dungeon" | "gridcannon" | "loot-the-loop" | "card-capture">;
export type LearningChoice = "learn" | "play";
export interface LearningPreferences {
  choice: LearningChoice | null;
  hintsEnabled: boolean;
}
export interface PreferenceStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}
const prefix = "cardforge.learning.v1.";
const defaults: LearningPreferences = { choice: null, hintsEnabled: true };

export function readLearningPreferences(storage: PreferenceStorage | null, game: PlayableLearningGame): LearningPreferences {
  if (!storage) return { ...defaults };
  try {
    const raw = storage.getItem(prefix + game);
    if (!raw) return { ...defaults };
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== "object" || Array.isArray(value)) return { ...defaults };
    const record = value as Record<string, unknown>;
    return {
      choice: record.choice === "learn" || record.choice === "play" ? record.choice : null,
      hintsEnabled: typeof record.hintsEnabled === "boolean" ? record.hintsEnabled : true,
    };
  } catch { return { ...defaults }; }
}

export function saveLearningPreferences(
  storage: PreferenceStorage | null, game: PlayableLearningGame, preferences: LearningPreferences,
): boolean {
  if (!storage) return false;
  try {
    storage.setItem(prefix + game, JSON.stringify(preferences));
    return true;
  } catch { return false; }
}

/** Guided sessions never use LocalGameStorage or result/statistics commits. */
export function createTutorialSession<State, Action, Setup>(
  engine: {
    createInitialState(setup: Setup): State;
    validateState(state: unknown): { valid: boolean };
    getLegalActions(state: Readonly<State>): readonly Action[];
    transition(state: Readonly<State>, action: Readonly<Action>): TransitionResult<State>;
  },
  setup: Setup,
) {
  let state = engine.createInitialState(setup);
  let previous: State | null = null;
  if (!engine.validateState(state).valid) throw new Error("Invalid tutorial setup");
  return {
    getState: (): State => structuredClone(state),
    getLegalActions: (): readonly Action[] => engine.getLegalActions(state),
    canUndo: () => previous !== null,
    abandon: async ():Promise<TransitionResult<State>>=>{
      const candidate={...structuredClone(state),outcome:'abandoned'} as State;
      if((state as {outcome?:string}).outcome!=='in-progress'||!engine.validateState(candidate).valid)return {accepted:false,state:structuredClone(state),reason:'No active mission'};
      state=candidate;previous=null;return {accepted:true,state:structuredClone(state)};
    },
    undo: async (): Promise<TransitionResult<State>> => {
      if(previous===null)return {accepted:false,state:structuredClone(state),reason:"No reversible order"};
      state=structuredClone(previous);previous=null;
      return {accepted:true,state:structuredClone(state)};
    },
    dispatch: async (action: Readonly<Action>): Promise<TransitionResult<State>> => {
      const next = engine.transition(structuredClone(state), structuredClone(action));
      if (!next.accepted) return { accepted: false, reason: next.reason, state: structuredClone(state) };
      const kind=(action as {type?:string}).type;
      previous=['place-number','place-figure','assign-armor','extract','reassign','start-replacement'].includes(kind??'') && (next.state as {outcome?:string}).outcome==='in-progress' ? structuredClone(state):null;
      state = structuredClone(next.state);
      return { accepted: true, state: structuredClone(state) };
    },
  };
}
