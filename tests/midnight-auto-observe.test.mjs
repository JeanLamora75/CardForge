import test from "node:test";
import assert from "node:assert/strict";
import {shouldAutoObserve} from "../src/application/midnight-auto-observe.ts";
test("only forced observation is automatic",()=>{
 assert.equal(shouldAutoObserve([{type:"look-around"}]),true);
 for(const actions of [[],[{type:"explore",distance:5}],[{type:"look-around"},{type:"return-to-path",noteIndex:0}],[{type:"look-around"},{type:"explore",distance:2}],[{type:"look-around"},{type:"mark-path"}]])assert.equal(shouldAutoObserve(actions),false);
});
