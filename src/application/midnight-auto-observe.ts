import type {MidnightSyndicateAction} from "../games/loot-the-loop/engine.ts";
/** Only a forced observation may be automated. Never inspect hidden identities. */
export function shouldAutoObserve(actions:readonly MidnightSyndicateAction[]):boolean {
 return actions.length===1&&actions[0].type==="look-around";
}
