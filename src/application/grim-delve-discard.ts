import type {GrimDelveAction,GrimDelveState} from "../games/clear-the-dungeon/engine.ts";
export function grimDiscardPreview(state:Pick<GrimDelveState,"hand"|"damages">,action:GrimDelveAction){
 const damage=state.damages.length;
 const ids=action.type==="discard"?state.hand.filter(id=>id===action.cardId):action.type==="discard-remaining"?state.hand.slice(0,Math.max(0,7-damage)):[];
 const after=damage+ids.length;
 return {ids,damage,after,confirm:ids.length>0&&(action.type==="discard-remaining"||after>=6),danger:after>=7?"fatal":after===6?"critical":after>=5?"danger":"normal"};
}
