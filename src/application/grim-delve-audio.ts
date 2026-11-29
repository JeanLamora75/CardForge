import type {SharedSettings} from "./shared-settings.ts";
import type {GrimDelveAction,GrimDelveState} from "../games/clear-the-dungeon/engine.ts";
export const grimAudioFiles={menu:"music/menu",gameplay:"music/gameplay",dungeon:"ambience/dungeon",grimoire:"ambience/grimoire",button:"sfx/button",close:"sfx/close",page:"sfx/page",deal:"sfx/deal",select:"sfx/select",place:"sfx/place",move:"sfx/move",ready:"sfx/ready",invalid:"sfx/invalid",attack:"sfx/attack",defeated:"sfx/defeated",joker:"sfx/joker",damage:"sfx/damage",warning:"sfx/warning",victory:"music/victory",defeat:"music/defeat"} as const;
export type GrimSound=keyof typeof grimAudioFiles;
type Scene="off"|"menu"|"gameplay"|"rules";
type Channel="music"|"ambience"|"sounds";
let scene:Scene="off",hidden=false,unlocked=false,finished=false,reading=false;
let volumes={music:0,ambience:0,sounds:0};
const loops=new Map<GrimSound,{audio:HTMLAudioElement;target:number;timer?:ReturnType<typeof setInterval>}>();
const effects=new Map<HTMLAudioElement,Channel>();
let queue:ReturnType<typeof setTimeout>[]=[];
function create(key:GrimSound,loop:boolean){try{const a=new Audio(new URL("assets/audio/grim-delve/"+grimAudioFiles[key]+".ogg",document.baseURI).href);a.loop=loop;return a;}catch{return null;}}
function stop(a:HTMLAudioElement){a.pause();try{a.currentTime=0;}catch{/* no metadata */}}
function clearEffects(){queue.forEach(clearTimeout);queue=[];for(const a of effects.keys())stop(a);effects.clear();}
function remove(key:GrimSound){const l=loops.get(key);if(!l)return;clearInterval(l.timer);stop(l.audio);loops.delete(key);}
function fade(key:GrimSound,target:number){const l=loops.get(key);if(!l)return;if(l.target===target)return;clearInterval(l.timer);l.target=target;const start=l.audio.volume;const time=Date.now();l.timer=setInterval(()=>{const p=Math.min(1,(Date.now()-time)/1500);l.audio.volume=start+(target-start)*p;if(p===1){clearInterval(l.timer);l.timer=undefined;if(!target)remove(key);}},50);}
function sync(immediate=false){
 const wanted=new Map<GrimSound,number>();
 if(unlocked&&!hidden&&scene!=="off"&&!finished){const rules=reading||scene==="rules";if(volumes.music)wanted.set(scene==="gameplay"&&!rules?"gameplay":"menu",volumes.music/100);if(volumes.ambience&&(rules||scene==="gameplay"))wanted.set(rules?"grimoire":"dungeon",volumes.ambience/100*.45);}
 for(const [key,l] of loops){const target=wanted.get(key)??0;const muted=(key==="menu"||key==="gameplay")?!volumes.music:!volumes.ambience;if(immediate||hidden||muted||scene==="off"){if(!target)remove(key);else{clearInterval(l.timer);l.target=target;l.audio.volume=target;}}else fade(key,target);}
 for(const [key,target] of wanted){if(loops.has(key))continue;const a=create(key,true);if(!a)continue;a.volume=0;loops.set(key,{audio:a,target:-1});void a.play().catch(()=>{if(loops.get(key)?.audio===a)remove(key);});fade(key,target);}
}
export function setGrimScene(next:Scene){if(next!==scene){clearEffects();scene=next;finished=false;reading=false;}sync();}
export function setGrimReading(value:boolean){reading=value;sync();}
export function unlockGrimAudio(){unlocked=true;sync();}
export function setGrimHidden(value:boolean){hidden=value;if(value)clearEffects();sync(value);}
export function updateGrimAudio(s:SharedSettings){volumes={music:s.musicVolume,ambience:s.ambienceVolume,sounds:s.soundsVolume};for(const [a,ch] of effects){a.volume=volumes[ch]/100;if(!volumes[ch]){stop(a);effects.delete(a);}}sync();}
export function setGrimFinished(value:boolean){if(finished===value)return;finished=value;if(!value)clearEffects();sync();}
export function playGrimSound(key:GrimSound,channel:Channel="sounds"){if(!unlocked||hidden||scene==="off"||!volumes[channel])return;while(effects.size>=3){const a=effects.keys().next().value;if(!a)break;stop(a);effects.delete(a);}const a=create(key,false);if(!a)return;a.volume=volumes[channel]/100;effects.set(a,channel);const done=()=>effects.delete(a);a.addEventListener("ended",done,{once:true});a.addEventListener("error",done,{once:true});void a.play().catch(done);}
export function grimActionSounds(action:GrimDelveAction,before:GrimDelveState,after:GrimDelveState):GrimSound[]{
 if(after.outcome==="win")return ["victory"];
 if(after.outcome==="loss")return ["defeat"];
 const out:GrimSound[]=[];
 if(action.type==="trigger-attack")out.push("attack","defeated");
 else if(action.type==="discard"||action.type==="discard-remaining"){out.push("damage");if(before.damages.length<6&&after.damages.length===6)out.push("warning");}
 else if(action.type==="end-hand")out.push("deal");
 else if(action.type==="take-back"||action.type==="move-power")out.push("move");
 else if(action.type==="place-power"){out.push("place");if(after.attacks.some(a=>a.monsterId===action.monsterId&&a.powers.length===2)&&!before.attacks.some(a=>a.monsterId===action.monsterId&&a.powers.length===2))out.push("ready");}
 if("cardId" in action&&action.cardId.startsWith("joker-")&&(action.type==="place-power"||action.type==="trigger-attack"))out.unshift("joker");
 return out;
}
export function playGrimAction(action:GrimDelveAction,before:GrimDelveState,after:GrimDelveState,attackAlreadyPlayed=false){queue.forEach(clearTimeout);queue=[];const sounds=grimActionSounds(action,before,after).filter(key=>!attackAlreadyPlayed||key!=="attack");if(after.outcome==="win"||after.outcome==="loss"){clearEffects();setGrimFinished(true);playGrimSound(sounds[0],"music");return;}let delay=0;for(const key of sounds){if(delay===0)playGrimSound(key);else queue.push(setTimeout(()=>playGrimSound(key),delay));delay+=key==="joker"?850:key==="attack"?750:key==="damage"?550:340;}}
