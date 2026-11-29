import type {SharedSettings} from "./shared-settings.ts";
import type {MidnightSyndicateAction,inspectMidnightSyndicate} from "../games/loot-the-loop/engine.ts";
export const midnightAudioFiles={menu:"music/menu",gameplay:"music/gameplay",victory:"music/victory",defeat:"music/defeat",rain:"ambience/night-rain",city:"ambience/night-city",shuffle:"sfx/cards/shuffle",observe:"sfx/cards/observe",explore:"sfx/cards/explore",location:"sfx/cards/collect-location",evidence:"sfx/cards/collect-evidence",mark:"sfx/cards/mark-path",returnNote:"sfx/cards/return-note",threat:"sfx/events/threat-revealed",fourth:"sfx/events/fourth-evidence",fatal:"sfx/events/fatal-threat",deadEnd:"sfx/events/dead-end",extraction:"sfx/events/extraction",button:"sfx/interface/button",page:"sfx/interface/page"} as const;
export type MidnightSound=keyof typeof midnightAudioFiles;
type Scene="off"|"menu"|"gameplay";
type Channel="music"|"ambience"|"sounds";
type View=ReturnType<typeof inspectMidnightSyndicate>;
export type MidnightCue={key:MidnightSound;delay:number;channel?:Channel};
const visibleIds=(view:View)=>new Set(view.deck.flatMap(c=>c.faceUp?[c.id]:[]));
const rank=(id:string)=>Number(id.split("-").at(-1));
const evidence=(view:View)=>view.loot.filter(c=>c.faceUp&&c.id!=="joker-1"&&rank(c.id)===1).length;
export function midnightActionCues(action:MidnightSyndicateAction,before:View,after:View):MidnightCue[]{
 if(before.outcome!=="in-progress")return [];
 if(after.outcome==="win")return [{key:"extraction",delay:0},{key:"victory",delay:300,channel:"music"}];
 if(after.outcome==="loss"){const top=after.deck[0];return [{key:action.type==="explore"&&top?.faceUp&&rank(top.id)>=11?"fatal":"deadEnd",delay:0},{key:"defeat",delay:300,channel:"music"}];}
 const cues:MidnightCue[]=[{key:action.type==="look-around"?"observe":action.type==="explore"?"explore":action.type==="mark-path"?"mark":"returnNote",delay:0}];
 const old=visibleIds(before);
 if(action.type==="look-around"&&after.deck.some(c=>c.faceUp&&rank(c.id)>=11&&!old.has(c.id)))cues.push({key:"threat",delay:220});
 if(after.loot.length>before.loot.length)cues.push({key:evidence(after)>evidence(before)?evidence(after)===4?"fourth":"evidence":"location",delay:220});
 return cues;
}
let scene:Scene="off",unlocked=false,hidden=false,finished=false,reading=false;
let volumes={music:0,ambience:0,sounds:0};
const loops=new Map<MidnightSound,{audio:HTMLAudioElement;target:number;timer?:ReturnType<typeof setInterval>}>();
const effects=new Map<HTMLAudioElement,{channel:Channel;factor:number}>();
const timers=new Map<ReturnType<typeof setTimeout>,Channel>();
function create(key:MidnightSound,loop:boolean){try{if(typeof Audio==="undefined")return null;const a=new Audio(new URL("assets/audio/midnight-syndicate/"+midnightAudioFiles[key]+".wav",document.baseURI).href);a.loop=loop;return a;}catch{return null;}}
function stop(a:HTMLAudioElement){a.pause();try{a.currentTime=0;}catch{/* no metadata */}}
function clearEffects(){for(const t of timers.keys())clearTimeout(t);timers.clear();for(const a of effects.keys())stop(a);effects.clear();}
function remove(key:MidnightSound){const l=loops.get(key);if(!l)return;clearInterval(l.timer);stop(l.audio);loops.delete(key);}
function fade(key:MidnightSound,target:number){const l=loops.get(key);if(!l||l.target===target)return;clearInterval(l.timer);l.target=target;const start=l.audio.volume,at=Date.now();l.timer=setInterval(()=>{const p=Math.min(1,(Date.now()-at)/350);l.audio.volume=start+(target-start)*p;if(p===1){clearInterval(l.timer);l.timer=undefined;if(!target)remove(key);}},35);}
function sync(immediate=false){
 const wanted=new Map<MidnightSound,number>();
 if(unlocked&&!hidden&&scene!=="off"&&(!finished||reading)){
  if(volumes.music)wanted.set(scene==="gameplay"&&!reading?"gameplay":"menu",volumes.music/100*.7);
  if(scene==="gameplay"&&!reading&&volumes.ambience){wanted.set("rain",volumes.ambience/100*.32);wanted.set("city",volumes.ambience/100*.22);}
 }
 for(const [key,l] of loops){const target=wanted.get(key)??0;const muted=key==="menu"||key==="gameplay"?!volumes.music:!volumes.ambience;if(immediate||hidden||muted||scene==="off"||finished&&!reading){if(!target)remove(key);else{clearInterval(l.timer);l.target=target;l.audio.volume=target;}}else fade(key,target);}
 for(const [key,target] of wanted){if(loops.has(key))continue;const a=create(key,true);if(!a)continue;a.volume=0;loops.set(key,{audio:a,target:-1});void a.play().catch(()=>{if(loops.get(key)?.audio===a)remove(key);});fade(key,target);}
}
export function setMidnightScene(next:Scene){if(next!==scene){clearEffects();scene=next;finished=false;reading=false;}sync();}
export function unlockMidnightAudio(){unlocked=true;sync();}
export function setMidnightHidden(value:boolean){hidden=value;if(value)clearEffects();sync(value);}
export function setMidnightReading(value:boolean){if(reading===value)return;reading=value;if(value)clearEffects();sync();}
export function updateMidnightAudio(s:SharedSettings){volumes={music:s.musicVolume,ambience:s.ambienceVolume,sounds:s.soundsVolume};for(const [a,e] of effects){a.volume=volumes[e.channel]/100*e.factor;if(!volumes[e.channel]){stop(a);effects.delete(a);}}for(const [t,ch] of timers)if(!volumes[ch]){clearTimeout(t);timers.delete(t);}sync();}
export function setMidnightFinished(value:boolean){if(finished===value)return;finished=value;clearEffects();sync(value);}
export function playMidnightSound(key:MidnightSound,channel:Channel="sounds",factor=.75){if(!unlocked||hidden||scene==="off"||!volumes[channel])return;
 while(effects.size>=4){const oldest=effects.keys().next().value;if(!oldest)break;stop(oldest);effects.delete(oldest);}
 const a=create(key,false);if(!a)return;a.volume=Math.min(1,volumes[channel]/100*factor);effects.set(a,{channel,factor});const done=()=>effects.delete(a);a.addEventListener("ended",done,{once:true});a.addEventListener("error",done,{once:true});void a.play().catch(done);
}
export function playMidnightAction(action:MidnightSyndicateAction,before:View,after:View){if(scene!=="gameplay"||reading)return;clearEffects();if(after.outcome!=="in-progress")setMidnightFinished(true);for(const cue of midnightActionCues(action,before,after)){const ch=cue.channel??"sounds";if(!unlocked||hidden||!volumes[ch])continue;if(!cue.delay)playMidnightSound(cue.key,ch);else{const t=setTimeout(()=>{timers.delete(t);playMidnightSound(cue.key,ch);},cue.delay);timers.set(t,ch);}}}
