import type {GrimDelveAction,GrimDelveState} from "../games/clear-the-dungeon/engine.ts";
export function grimCanAutoClose(state:Pick<GrimDelveState,"outcome"|"hand">,legal:readonly GrimDelveAction[]){
 return state.outcome==="in-progress"&&state.hand.length===0&&legal.length===1&&legal[0].type==="end-hand";
}
export function grimMotionEnabled(){
 const preference=document.documentElement.dataset.motion;
 return preference==="on"||(preference!=="off"&&!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
}
