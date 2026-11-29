import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {thunderAudioFiles,thunderActionCues,setThunderScene,setThunderHidden,unlockThunderAudio,updateThunderAudio,playThunderSound,finishThunderMission} from "../src/application/thunderfighter-audio.ts";
test("Thunderfighter audio catalog matches all 20 approved WAV files",()=>{
 const manifest=JSON.parse(readFileSync("docs/assets/thunderfighter/audio-v1/manifest.json","utf8"));
 const paths=Object.values(thunderAudioFiles).map(p=>"public/assets/audio/thunderfighter/"+p+".wav");
 assert.equal(paths.length,20);assert.equal(new Set(paths).size,20);assert.deepEqual(paths.sort(),manifest.map(x=>x.path).sort());
 for(const p of paths){const b=readFileSync(p);assert.equal(b.toString("ascii",0,4),"RIFF");assert.equal(b.toString("ascii",8,12),"WAVE");}
});
test("Thunderfighter accepted shots distinguish actual neutralization from insufficient firepower",()=>{
 const before={pendingFigures:[],specialReserve:[],defeatedFigures:[]};
 const after={...before,defeatedFigures:["clubs-11"]};
 const shots=[{figureId:"clubs-11",success:true},{figureId:"hearts-12",success:false}];
 const cues=thunderActionCues({type:"place-number",cell:0},before,after,shots);
 assert.equal(cues.filter(c=>c.key==="laser").length,2);
 assert.equal(cues.filter(c=>c.key==="neutralize").length,1);
 assert.equal(cues.filter(c=>c.key==="dissipate").length,1);
 assert.ok(cues.find(c=>c.key==="dissipate").delay>cues.find(c=>c.key==="impact").delay);
});
test("Thunderfighter radar cues depend only on revealed changes",()=>{
 const before={pendingFigures:[],specialReserve:[],drawPile:["hearts-13"]};
 assert.deepEqual(thunderActionCues({type:"draw-card"},before,{...before,drawPile:["clubs-1"]},[]).map(c=>c.key),["radar"]);
 assert.deepEqual(thunderActionCues({type:"draw-card"},before,{...before,specialReserve:["joker-1"]},[]).map(c=>c.key),["radar","singularity"]);
});
test("Thunderfighter scene, independent volumes, visibility and one-shot finale",()=>{
 const instances=[];const previousAudio=globalThis.Audio,previousDocument=globalThis.document;
 globalThis.document={baseURI:"https://example.test/"};
 globalThis.Audio=class {constructor(src){this.src=src;this.paused=true;instances.push(this);}play(){this.paused=false;return Promise.resolve();}pause(){this.paused=true;}addEventListener(){}};
 try{
  updateThunderAudio({musicVolume:60,ambienceVolume:30,soundsVolume:0});setThunderScene("gameplay");
  assert.equal(instances.length,0);unlockThunderAudio();
  assert.equal(instances.filter(a=>!a.paused&&a.loop).length,3);
  playThunderSound("laser");assert.equal(instances.length,3);
  updateThunderAudio({musicVolume:0,ambienceVolume:30,soundsVolume:50});
  assert.equal(instances.filter(a=>!a.paused&&a.loop).length,2);
  playThunderSound("laser");assert.equal(instances.at(-1).volume,.5);
  setThunderHidden(true);assert.ok(instances.every(a=>a.paused));
  setThunderHidden(false);updateThunderAudio({musicVolume:50,ambienceVolume:0,soundsVolume:50});
  finishThunderMission("win");assert.ok(instances.at(-1).src.endsWith("/victory.wav"));assert.equal(instances.at(-1).loop,false);
  assert.equal(instances.filter(a=>!a.paused&&a.loop).length,0);
 }finally{setThunderScene("off");globalThis.Audio=previousAudio;globalThis.document=previousDocument;}
});
