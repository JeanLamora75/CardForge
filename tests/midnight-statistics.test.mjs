import test from "node:test";
import assert from "node:assert/strict";
import {IDBFactory} from "fake-indexeddb";
import {createIndexedDbGameStorage} from "../src/adapters/indexeddb-game-storage.ts";
import {midnightChronicle as chronicle} from "../src/application/midnight-statistics.ts";
const stats=(won,lost,abandoned)=>({gameId:"loot-the-loop",played:won+lost+abandoned,won,lost,abandoned});
test("Chronicle exact threshold, abandonment, no-game states",()=>{
 for(const [w,l,a,edition] of [[0,0,0,0],[0,0,2,1],[0,3,0,2],[1,4,0,3],[1,3,0,4],[1,1,0,5],[3,1,0,6],[10,0,4,6]]){
  const c=chronicle(stats(w,l,a),[]);assert.equal(c.edition,edition);assert.equal(c.total,w+l+a);assert.equal(c.rate,w+l?w/(w+l):null);assert.ok(c.fr.title&&c.en.title);
 }
});
test("Chronicle only valid victories of this game, unknown is not zero",()=>{
 const r=(gameId,outcome,score)=>({gameId,outcome,score});
 const c=chronicle(stats(3,1,1),[r("loot-the-loop","win",8),r("loot-the-loop","win",12),r("loot-the-loop","win",41),r("gridcannon","win",40),r("loot-the-loop","loss",39)]);
 assert.equal(c.best,12);assert.equal(c.partial,true);assert.equal(chronicle(stats(1,0,0),null).best,null);assert.equal(chronicle(stats(0,0,0),[]).best,null);
});
test("IndexedDB history read filters by game and does not mutate data",async()=>{
 const factory=new IDBFactory(),name="chronicle";const storage=createIndexedDbGameStorage({factory,name});
 for(const [gameId,score] of [["loot-the-loop",8],["gridcannon",4]]){
  const sessionId="a",save={gameId,sessionId,formatVersion:1,rulesVersion:"test",state:{outcome:"win"}};
  const result={id:JSON.stringify([gameId,sessionId]),gameId,sessionId,outcome:"win",score};
  await storage.commit({save,result,statistics:{...stats(1,0,0),gameId}});
 }
 const before=await storage.readStatistics("loot-the-loop"),history=await storage.readResultsForGame("loot-the-loop");
 assert.equal(history.length,1);assert.equal(history[0].score,8);assert.deepEqual(await storage.readStatistics("loot-the-loop"),before);assert.deepEqual(await storage.readResult(history[0].id),history[0]);
});
