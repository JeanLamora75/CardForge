import test from 'node:test';
import assert from 'node:assert/strict';
import { IDBFactory } from 'fake-indexeddb';
import { createIndexedDbGameStorage } from '../src/adapters/indexeddb-game-storage.ts';
import { startPersistentGame, resumePersistentGame } from '../src/application/persistent-game-session.ts';
import { createTutorialSession } from '../src/application/learning.ts';
import { thunderfighterEngine as engine } from '../src/games/gridcannon/engine.ts';

const options={gameId:'gridcannon',rulesVersion:'v2',formatVersion:1,sessionId:'undo-test'};
function fixture(){
 for(let seed=1;seed<1000;seed++){
  const state=engine.createInitialState({seed});
  const action=engine.getLegalActions(state).find(a=>a.type==='place-figure');
  if(action&&engine.transition(state,action).state.outcome==='in-progress')return {seed,state,action};
 }
 throw Error('No suitable seed');
}
test('undo restores complete state, persists it, and is single level',async()=>{
 const storage=createIndexedDbGameStorage({factory:new IDBFactory()});
 const {seed,action}=fixture();
 const session=await startPersistentGame(engine,storage,options,{seed});
 const before=session.getState();
 assert.equal(session.canUndo(),false);
 assert.equal((await session.dispatch(action)).accepted,true);
 assert.equal(session.canUndo(),true);
 assert.equal((await session.undo()).accepted,true);
 assert.deepEqual(session.getState(),before);
 assert.deepEqual((await storage.readGame(options.gameId)).state,before);
 assert.equal(session.canUndo(),false);
 assert.equal((await session.undo()).accepted,false);
 const resumed=await resumePersistentGame(engine,storage,options);
 assert.deepEqual(resumed.getState(),before);
 assert.equal(resumed.canUndo(),false);
 assert.equal(await storage.readStatistics(options.gameId),undefined);
});
test('next successful reveal clears undo and cancellation never crosses a draw',async()=>{
 const storage=createIndexedDbGameStorage({factory:new IDBFactory()});
 const {seed}=fixture();
 const session=await startPersistentGame(engine,storage,options,{seed});
 while(session.getState().phase==='initial-figures'){
  const action=session.getLegalActions().find(a=>a.type==='place-figure');
  assert.ok(action);await session.dispatch(action);
 }
 await session.dispatch({type:'start-replacement',cell:0});
 assert.equal(session.canUndo(),true);
 assert.equal((await session.dispatch({type:'draw-replacement'})).accepted,true);
 assert.equal(session.canUndo(),false);
 assert.equal((await session.undo()).accepted,false);
});
test('training undo restores state without persistence',async()=>{
 const {seed,action}=fixture();
 const session=createTutorialSession(engine,{seed});
 const before=session.getState();
 await session.dispatch(action);
 assert.equal(session.canUndo(),true);
 assert.equal((await session.undo()).accepted,true);
 assert.deepEqual(session.getState(),before);
 assert.equal(session.canUndo(),false);
});
test('undo refuses a state changed by a concurrent session',async()=>{
 const storage=createIndexedDbGameStorage({factory:new IDBFactory()});
 const {seed,action}=fixture();
 const session=await startPersistentGame(engine,storage,options,{seed});
 const before=session.getState();
 await session.dispatch(action);
 const current=session.getState();
 const save=await storage.readGame(options.gameId);
 await storage.commit({save:{...save,state:before}});
 await assert.rejects(session.undo());
 assert.deepEqual(session.getState(),current);
 assert.deepEqual((await storage.readGame(options.gameId)).state,before);
});
