import test from "node:test";
import assert from "node:assert/strict";
import {shouldAutoObserve} from "../src/application/midnight-auto-observe.ts";
import {midnightSyndicateEngine as engine,inspectMidnightSyndicate} from "../src/games/loot-the-loop/engine.ts";
test("observation takes priority over all other legal actions",()=>{
 for(let count=0;count<=3;count++){
  const state=engine.createInitialState({seed:42});
  const notes=state.deck.filter(c=>/^.*-(?:[2-9]|10)$/.test(c.id)).slice(0,count).map(c=>({...c,faceUp:true}));
  const fixture={...state,notes,deck:state.deck.filter(c=>!notes.some(n=>n.id===c.id))};
  const before=inspectMidnightSyndicate(fixture);
  assert.equal(before.actions.filter(a=>a.type==="return-to-path").length,count);
  assert.equal(shouldAutoObserve(before.actions),true);
  const result=engine.transition(fixture,{type:"look-around"});
  assert.equal(result.accepted,true);
  assert.deepEqual(result.state.notes,notes);
  assert.deepEqual(result.state.deck.map(c=>c.id),fixture.deck.map(c=>c.id));
  assert.equal(shouldAutoObserve(inspectMidnightSyndicate(result.state).actions),false);
 }
 assert.equal(shouldAutoObserve([{type:"look-around"},{type:"explore",distance:5}]),true);
 assert.equal(shouldAutoObserve([]),false);
 assert.equal(shouldAutoObserve([{type:"return-to-path",noteIndex:0}]),false);
});
