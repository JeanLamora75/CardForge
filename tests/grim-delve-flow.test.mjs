import test from "node:test";
import assert from "node:assert/strict";
import {grimCanAutoClose} from "../src/application/grim-delve-flow.ts";
import {grimDelveEngine} from "../src/games/clear-the-dungeon/engine.ts";
test("automatic closure only when end-hand is sole legal action",()=>{
 const empty={outcome:"in-progress",hand:[]};
 assert.equal(grimCanAutoClose(empty,[{type:"end-hand"}]),true);
 for(const action of [{type:"take-back",cardId:"hearts-8"},{type:"move-power",cardId:"hearts-8",monsterId:"spades-13"}])assert.equal(grimCanAutoClose(empty,[{type:"end-hand"},action]),false);
 assert.equal(grimCanAutoClose({...empty,outcome:"loss"},[{type:"end-hand"}]),false);
 assert.equal(grimCanAutoClose({...empty,hand:["hearts-8"]},[{type:"end-hand"}]),false);
 assert.equal(grimCanAutoClose(empty,[]),false);
});
test("engine deals next hand after all cards discarded, without extra damage",()=>{
 let s=grimDelveEngine.createInitialState({seed:42});
 const discarded=grimDelveEngine.transition(s,{type:"discard-remaining"});assert.equal(discarded.accepted,true);s=discarded.state;
 assert.equal(grimCanAutoClose(s,grimDelveEngine.getLegalActions(s)),true);
 const expected=s.drawPile.slice(0,3);
 const next=grimDelveEngine.transition(s,{type:"end-hand"});assert.equal(next.accepted,true);
 assert.deepEqual(next.state.hand,expected);assert.equal(next.state.handNumber,s.handNumber+1);assert.deepEqual(next.state.damages,s.damages);
});
test("actual engine preserves a reversible placement on an empty hand",()=>{
 let s=grimDelveEngine.createInitialState({seed:42});
 const first=grimDelveEngine.getLegalActions(s).find(a=>a.type==="place-power");assert.ok(first);
 const placed=grimDelveEngine.transition(s,first);assert.equal(placed.accepted,true);
 const emptied=grimDelveEngine.transition(placed.state,{type:"discard-remaining"});assert.equal(emptied.accepted,true);
 const legal=grimDelveEngine.getLegalActions(emptied.state);
 assert.ok(legal.some(a=>a.type==="take-back"));assert.equal(grimCanAutoClose(emptied.state,legal),false);
});
