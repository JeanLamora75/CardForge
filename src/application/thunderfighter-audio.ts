import type {SharedSettings} from "./shared-settings.ts";
import type {ThunderfighterAction,ThunderfighterState,ThunderShot} from "../games/gridcannon/engine.ts";

export const thunderAudioFiles={
 menu:"music/menu",gameplay:"music/gameplay",victory:"music/victory",defeat:"music/defeat",
 command:"ambience/command-deck",watch:"ambience/space-watch",
 button:"sfx/interface/button",activation:"sfx/interface/activation",radar:"sfx/cards/radar",deploy:"sfx/cards/deploy",
 alert:"sfx/interface/alert",undo:"sfx/interface/undo",lock:"sfx/combat/lock",laser:"sfx/combat/laser",
 impact:"sfx/combat/impact",neutralize:"sfx/combat/neutralize",dissipate:"sfx/combat/dissipate",armor:"sfx/combat/armor",alpha:"sfx/combat/alpha",singularity:"sfx/combat/singularity"
} as const;
export type ThunderSound=keyof typeof thunderAudioFiles;
type Scene="off"|"menu"|"gameplay";
type Channel="music"|"ambience"|"sounds";
export type Cue={key:ThunderSound;delay:number;factor?:number};
let scene:Scene="off",hidden=false,unlocked=false,finished=false;
let finaleTimer:ReturnType<typeof setTimeout>|null=null;
let volumes={music:0,ambience:0,sounds:0};
const loops=new Map<ThunderSound,HTMLAudioElement>();
const effects=new Map<HTMLAudioElement,{channel:Channel;factor:number}>();
const timers=new Set<ReturnType<typeof setTimeout>>();
function create(key:ThunderSound,loop:boolean){
 try{if(typeof Audio==="undefined")return null;const a=new Audio(new URL("assets/audio/thunderfighter/"+thunderAudioFiles[key]+".wav",document.baseURI).href);a.loop=loop;return a;}catch{return null;}
}
function stop(a:HTMLAudioElement){a.pause();try{a.currentTime=0;}catch{}}
function clearEffects(){if(finaleTimer!==null){clearTimeout(finaleTimer);finaleTimer=null;}for(const timer of timers)clearTimeout(timer);timers.clear();for(const a of effects.keys())stop(a);effects.clear();}
function sync(){
 const wanted=new Map<ThunderSound,number>();
 if(unlocked&&!hidden&&scene!=="off"&&!finished){
  if(volumes.music)wanted.set(scene,volumes.music/100*.75);
  if(scene==="gameplay"&&volumes.ambience){wanted.set("command",volumes.ambience/100*.65);wanted.set("watch",volumes.ambience/100*.45);}
 }
 for(const [key,a] of loops)if(!wanted.has(key)){stop(a);loops.delete(key);}
 for(const [key,volume] of wanted){let a=loops.get(key);if(!a){const created=create(key,true);if(!created)continue;a=created;loops.set(key,a);}a.volume=volume;if(a.paused)void a.play().catch(()=>{});}
}
export function setThunderScene(next:Scene){if(next!==scene){clearEffects();scene=next;finished=false;}sync();}
export function unlockThunderAudio(){unlocked=true;sync();}
export function setThunderHidden(value:boolean){hidden=value;if(value){if(finaleTimer!==null)finished=true;clearEffects();}sync();}
export function updateThunderAudio(s:SharedSettings){volumes={music:s.musicVolume,ambience:s.ambienceVolume,sounds:s.soundsVolume};for(const [a,e] of effects){a.volume=Math.min(1,volumes[e.channel]/100*e.factor);if(!volumes[e.channel]){stop(a);effects.delete(a);}}if(!volumes.sounds){for(const timer of timers)clearTimeout(timer);timers.clear();}sync();}
export function playThunderSound(key:ThunderSound,channel:Channel="sounds",factor=1){
 if(!unlocked||hidden||scene==="off"||!volumes[channel]||(finished&&channel==="sounds"&&key!=="button"&&key!=="activation"))return;
 if(effects.size>=8){const oldest=effects.keys().next().value;if(oldest){stop(oldest);effects.delete(oldest);}}
 const a=create(key,false);if(!a)return;a.volume=Math.min(1,volumes[channel]/100*factor);effects.set(a,{channel,factor});
 const remove=()=>effects.delete(a);a.addEventListener("ended",remove,{once:true});a.addEventListener("error",remove,{once:true});void a.play().catch(remove);
}
export function playThunderCues(cues:readonly Cue[]){
 if(!unlocked||hidden||scene!=="gameplay"||finished||!volumes.sounds)return;
 for(const cue of cues){if(!cue.delay)playThunderSound(cue.key,"sounds",cue.factor);else{const timer=setTimeout(()=>{timers.delete(timer);playThunderSound(cue.key,"sounds",cue.factor);},cue.delay);timers.add(timer);}}
}
export function resetThunderEffects(){clearEffects();}
export function setThunderFinished(value:boolean){if(finished===value)return;finished=value;clearEffects();sync();}
export function finishThunderMission(outcome:"win"|"loss"|"abandoned",cues:readonly Cue[]=[]){
 clearEffects();playThunderCues(cues);
 const finish=()=>{finaleTimer=null;finished=true;sync();playThunderSound(outcome==="win"?"victory":"defeat","music",.8);};
 if(cues.length&&volumes.sounds&&!hidden&&unlocked){finaleTimer=setTimeout(finish,Math.max(...cues.map(c=>c.delay))+250);}else finish();
}
export function thunderActionCues(action:ThunderfighterAction,before:ThunderfighterState,after:ThunderfighterState,shots:readonly ThunderShot[]):Cue[]{
 const cues:Cue[]=[];
 const add=(key:ThunderSound,delay=0,factor=1)=>cues.push({key,delay,factor});
 switch(action.type){
 case "draw-card":case "draw-search":case "draw-replacement":add("radar");break;
 case "place-figure":case "place-number":case "start-replacement":add("deploy");break;
 case "skip-replacement":add("activation");break;
 case "assign-armor":add("armor");break;
 case "extract":add("alpha");break;
 case "reassign":add("singularity");break;
 }
 if(after.pendingFigures.some(id=>!before.pendingFigures.includes(id)))add("alert",160,.55);
 for(const id of after.specialReserve.filter(id=>!before.specialReserve.includes(id)))add(id.startsWith("joker-")?"singularity":"alpha",180,.4);
 shots.forEach((shot,i)=>{const delay=i*170;add("laser",delay+30,.85);const success=(after.defeatedFigures??[]).includes(shot.figureId)&&!(before.defeatedFigures??[]).includes(shot.figureId);add(success?"impact":"dissipate",delay+150,.75);if(success)add("neutralize",delay+270,.8);});
 return cues;
}
