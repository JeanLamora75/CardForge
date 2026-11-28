import test from 'node:test';
import assert from 'node:assert/strict';
import { IDBFactory } from 'fake-indexeddb';
import { createIndexedDbGameStorage } from '../src/adapters/indexeddb-game-storage.ts';
import { startPersistentGame,resumePersistentGame } from '../src/application/persistent-game-session.ts';
import { replayFinishedGame } from '../src/application/game-results.ts';
import { createTutorialSession } from '../src/application/learning.ts';
import { thunderfighterEngine as engine } from '../src/games/gridcannon/engine.ts';

const options={gameId:'gridcannon',rulesVersion:'v2',formatVersion:1,sessionId:'mission'};
test('withdrawal preserves all cards, records once, and permits replay',async()=>{
 const storage=createIndexedDbGameStorage({factory:new IDBFactory()});
 const session=await startPersistentGame(engine,storage,options,{seed:3201});
 const before=session.getState();
 const result=await session.abandon();
 assert.equal(result.accepted,true);
 assert.deepEqual(result.state,{...before,outcome:'abandoned'});
 assert.equal(engine.validateState(result.state).valid,true);
 assert.equal(session.canUndo(),false);
 assert.deepEqual(session.getLegalActions(),[]);
 assert.equal((await session.abandon()).accepted,false);
 const restored=await resumePersistentGame(engine,storage,options);
 assert.deepEqual(restored.getState(),result.state);
 assert.deepEqual(await storage.readStatistics('gridcannon'),{gameId:'gridcannon',played:1,won:0,lost:0,abandoned:1});
 const replay=await replayFinishedGame(engine,storage,options,{seed:42},'next-mission');
 assert.equal(replay.getState().outcome,'in-progress');
 assert.equal((await storage.readStatistics('gridcannon')).abandoned,1);
});
test('suspension/resume changes neither state nor statistics',async()=>{
 const storage=createIndexedDbGameStorage({factory:new IDBFactory()});
 const session=await startPersistentGame(engine,storage,options,{seed:42});
 const restored=await resumePersistentGame(engine,storage,options);
 assert.deepEqual(restored.getState(),session.getState());
 assert.equal(await storage.readStatistics('gridcannon'),undefined);
});
test('training withdrawal is local and disables further play',async()=>{
 const session=createTutorialSession(engine,{seed:3201});
 const before=session.getState();
 assert.equal((await session.abandon()).accepted,true);
 assert.deepEqual(session.getState(),{...before,outcome:'abandoned'});
 assert.equal(session.canUndo(),false);
 assert.deepEqual(session.getLegalActions(),[]);
});
test('withdrawal refuses a concurrent change to an active save',async()=>{
 const storage=createIndexedDbGameStorage({factory:new IDBFactory()});
 const a=await startPersistentGame(engine,storage,options,{seed:3201});
 const b=await resumePersistentGame(engine,storage,options);
 await b.dispatch(b.getLegalActions()[0]);
 await assert.rejects(a.abandon());
 assert.equal((await storage.readGame('gridcannon')).state.outcome,'in-progress');
 assert.equal(await storage.readStatistics('gridcannon'),undefined);
});
