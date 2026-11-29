import test from "node:test";
import assert from "node:assert/strict";
import {grimDiscardPreview} from "../src/application/grim-delve-discard.ts";
import {grimDelveEngine} from "../src/games/clear-the-dungeon/engine.ts";
test("preview matches actual engine for every damage level and discard action",()=>{
 for(let damage=0;damage<7;damage++){
  const state=grimDelveEngine.createInitialState({seed:42});
  state.damages=state.drawPile.splice(0,damage);
  for(const action of [{type:"discard",cardId:state.hand[0]},{type:"discard-remaining"}]){
   const preview=grimDiscardPreview(state,action);
   const result=grimDelveEngine.transition(state,action);
   assert.equal(result.accepted,true);
   assert.equal(preview.after,result.state.damages.length);
   assert.deepEqual(preview.ids,result.state.damages.slice(damage));
   assert.equal(preview.confirm,action.type==="discard-remaining"||preview.after>=6);
   assert.equal(preview.danger==="fatal",result.state.outcome==="loss");
  }
 }
});
test("non-discard actions never request discard confirmation",()=>{
 const state=grimDelveEngine.createInitialState({seed:42});
 assert.equal(grimDiscardPreview(state,{type:"end-hand"}).confirm,false);
});

test("abandoned expedition is valid but offers no legal actions",()=>{const state={...grimDelveEngine.createInitialState({seed:42}),phase:"finished",outcome:"abandoned"};assert.equal(grimDelveEngine.validateState(state).valid,true);assert.deepEqual(grimDelveEngine.getLegalActions(state),[]);assert.equal(grimDelveEngine.getVictoryScore(state),null);});
