import type {MidnightSyndicateAction} from "../games/loot-the-loop/engine.ts";
/** Observation takes priority whenever legal (approved CardForge variant). Never inspect hidden identities. */
export function shouldAutoObserve(actions:readonly MidnightSyndicateAction[]):boolean {
 return actions.some(action=>action.type==="look-around");
}
