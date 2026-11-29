import {useEffect,useRef,useState} from "react";
import {playThunderSound} from "../application/thunderfighter-audio.ts";
import type {Locale} from "../i18n/language.ts";
import {thunderArt} from "../application/thunderfighter-art.ts";
import {ThunderCardFace} from "./ThunderfighterCard.tsx";
import {thunderCardLabel} from "../application/thunderfighter-card-view.ts";
import {thunderfighterManualPages as pages,type ThunderfighterManualPage} from "../application/thunderfighter-manual.ts";
import {WorldLogo} from "./ImmersiveMenu";
import victory from "../assets/thunderfighter-medal-win.svg";
import defeat from "../assets/thunderfighter-medal-loss.svg";
import withdrawal from "../assets/thunderfighter-medal-training.svg";
const asset=(name:string)=>import.meta.env.BASE_URL+"assets/manual/thunderfighter/tf-manual-"+name;
const icons=["01-mission","02-alliances","03-cards","04-deployment","05-fire","06-systems","07-armor","08-console","09-results"];
const chapters=[["Votre mission","Your mission"],["Les quatre factions","The four factions"],["Les forces en présence","Forces in play"],["Le déploiement tactique","Tactical deployment"],["Les règles d’engagement","Rules of engagement"],["L’arsenal tactique","Tactical arsenal"],["Les blindages adverses","Enemy armor"],["Le poste de commandement","Command station"],["L’issue de la mission","Mission outcome"]];
function Card({id,language,note}:{id:string;language:Locale;note?:string}){
 const label=thunderCardLabel(id,language).replace(/^Amiral ·/,"Amiral adverse ·").replace(/^Admiral ·/,"Enemy Admiral ·");
 const [suit,n]=id.split("-"),rank=suit==="joker"?null:Number(n),figure=rank!==null&&rank>=11,special=rank===1||rank===null;
 const factions:Record<string,string>={hearts:"Nova",diamonds:"Vector",spades:"Aegis",clubs:"Solaris"};
 const faction=factions[suit]??null,alliance=suit==="joker"?null:["hearts","diamonds"].includes(suit)?"phoenix":"orion";
 const attackFactions=figure?Object.keys(factions).filter(s=>rank===11||rank===12&&(["hearts","diamonds"].includes(s)=== (alliance==="phoenix"))||rank===13&&s===suit).map(s=>factions[s]):[];
 const card={id,rank,suit:suit==="joker"?null:suit as "hearts"|"diamonds"|"clubs"|"spades",faction,alliance,label,role:"",rule:"",attackFactions,figure,special,defeated:false,armor:0,resistance:figure?rank:null,value:special?null:rank,compact:rank===null?"S":rank===1?"α":rank===11?"L":rank===12?"C":rank===13?"A":String(rank)} as import("../application/thunderfighter-card-view.ts").ThunderCardView;
 return <figure className="tfm-card"><div className="tfm-card-face" data-suit={suit} role="img" aria-label={label}><ThunderCardFace card={card}/></div><figcaption>{label}{note?<b>{note}</b>:null}</figcaption></figure>;
}
function Visual({visual,language}:{visual:string;language:Locale}){
 const tr=(fr:string,en:string)=>language==="fr"?fr:en;
 const [type,key]=visual.split(":");
 const cards=(ids:string[])=> <div className="tfm-cards">{ids.map(id=><Card key={id} id={id} language={language}/>)}</div>;
 const scene:Record<string,string>={mission:asset("hero-mission.png"),assembly:asset("fleet-assembly.png"),armor:asset("enemy-armor.png"),victory,defeat,withdrawal};
 if(type==="scene")return <img className={"tfm-scene "+(["victory","defeat","withdrawal"].includes(key)?"tfm-emblem":"")} src={scene[key]} alt=""/>;
 if(type==="cards")return cards(key.split(","));
 const shot:Record<string,[string,string,string,string,string,string]>={fire:["diamonds-12","diamonds-7","hearts-6","clubs-8","7","6"],"shot-lieutenant":["diamonds-11","hearts-5","clubs-6","spades-8","5","6"],"shot-commander":["diamonds-12","diamonds-7","hearts-6","clubs-8","7","6"],"shot-admiral":["spades-13","spades-7","spades-6","clubs-8","7","6"],"shot-fail":["diamonds-12","diamonds-7","clubs-10","diamonds-8","7","0"],aim:["diamonds-12","diamonds-7","clubs-10","diamonds-8","7","0"]};
 if(shot[key]){const [target,a,b,trigger,x,y]=shot[key];const power=Number(x)+Number(y),resistance=Number(target.split("-")[1]);return <div className="tfm-shot" data-success={power>=resistance}><div className="tfm-shot-cards"><Card id={trigger} language={language} note={tr("Déclencheur · +0","Trigger · +0")}/><Card id={b} language={language} note={"+"+y}/><Card id={a} language={language} note={"+"+x}/><Card id={target} language={language} note={String(resistance)}/></div>{key==="fire"?<img className="tfm-scene" src={asset("interception.png")} alt=""/>:null}<div className="tfm-shot-line" aria-hidden="true">━━━━━━━━━━━━━━━ →</div><strong>{power}/{resistance} · {power>=resistance?tr("Cible neutralisée","Target neutralized"):tr("Puissance insuffisante","Insufficient firepower")}</strong></div>;}
 if(["board","periphery","double"].includes(key))return <div className="tfm-grid" data-diagram={key} aria-label={tr("Schéma du plateau","Board diagram")}>{Array.from({length:25},(_,i)=>{const x=i%5,y=Math.floor(i/5),corner=(x===0||x===4)&&(y===0||y===4),outer=x===0||x===4||y===0||y===4;const ids:Record<number,string>={6:"clubs-8",7:"hearts-6",8:"diamonds-7",11:"spades-5",16:"clubs-6",9:"diamonds-12",21:"hearts-11"};return <div key={i} className={corner?"corner":outer?"outer":"inner"}>{!corner?(key==="double"&&ids[i]?<img src={thunderArt[ids[i]]} alt={thunderCardLabel(ids[i],language)}/>:outer?"◇":"·"):null}</div>})}</div>;
 if(key==="alliances")return <div className="tfm-alliances"><section><b>Phoenix</b>{cards(["hearts-4","diamonds-4"])}</section><section><b>Orion</b>{cards(["spades-4","clubs-4"])}</section></div>;
 const examples:Record<string,string[]>={priority:["diamonds-12","diamonds-7","hearts-9","clubs-10"],replacement:["clubs-2","spades-7"],placement:["clubs-6","diamonds-8"],extract:["spades-1","clubs-6","diamonds-8"],move:["joker-1","clubs-6","spades-5"],blocked:["clubs-2","diamonds-10","spades-1"],"armor-priority":["hearts-4","hearts-11","hearts-12"],thresholds:["diamonds-11","diamonds-12","diamonds-13"],undo:["clubs-6","diamonds-8"]};
 const captions:Record<string,[string,string]>={priority:["Même faction → même alliance → autre faction","Same faction → same alliance → other faction"],replacement:["Chasseur retiré → bas de pioche → nouveau chasseur","Removed fighter → bottom of deck → new fighter"],placement:["6 → 8 : placement autorisé","6 → 8: legal placement"],extract:["Alpha → pile entière → bas de pioche","Alpha → entire stack → bottom of deck"],move:["Singularité → sommet de pile → destination","Singularity → top fighter → destination"],blocked:["Renfort bloqué → recours utile → sinon blindage","Blocked fighter → useful remedy → otherwise armor"],"armor-priority":["Même faction, puis alliance ; grade inférieur prioritaire","Same faction, then alliance; lowest rank first"],thresholds:["Défaite à 20 / 20 / 19","Defeat at 20 / 20 / 19"],undo:["Ordre → contre-ordre → état restauré","Order → counterorder → restored state"]};
 if(examples[key])return <div className="tfm-example">{cards(examples[key])}<strong>{captions[key][language==="fr"?0:1]}</strong></div>;
 if(key==="console")return <div className="tfm-example"><img className="tfm-scene" src={asset("command-bridge.png")} alt=""/><strong>{tr("Pioche · plateau · transmission · arsenal","Deck · board · transmission · arsenal")}</strong></div>;
 if(key==="mission-menu")return <div className="tfm-example">{[tr("Reprendre","Resume"),tr("Suspendre","Suspend"),tr("Abandonner (confirmation)","Abandon (confirmation)")].map(s=><p key={s}>{s}</p>)}</div>;
 return null;
}
export default function ThunderfighterRulebook({language,onBack,initialPage}:{language:Locale;onBack?:()=>void;initialPage?:ThunderfighterManualPage}){
 const tr=(fr:string,en:string)=>language==="fr"?fr:en;
 const [page,setPage]=useState<ThunderfighterManualPage|null>(initialPage??null);
 const [chapter,setChapter]=useState<number|null>(null);
 const heading=useRef<HTMLHeadingElement>(null),body=useRef<HTMLDivElement>(null),inner=useRef<HTMLDivElement>(null);
 const index=pages.findIndex(p=>p.id===page),current=pages[index],copy=current?.[language==="fr"?"fr":"en"];
 useEffect(()=>{body.current?.scrollTo(0,0);heading.current?.focus({preventScroll:true});},[page]);
 useEffect(()=>{
  const node=body.current,content=inner.current;if(!node||!content)return;
  let frame=0,disposed=false;
  const fit=()=>{if(disposed)return;for(const density of ["normal","compact","adjusted"]){node.dataset.density=density;if(node.scrollHeight<=node.clientHeight+1)break;}node.dataset.overflow=String(node.scrollHeight>node.clientHeight+1);};
  const schedule=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(fit);};
  const observer=new ResizeObserver(schedule);observer.observe(node);
  const images=Array.from(content.querySelectorAll("img"));images.forEach(img=>img.addEventListener("load",schedule));
  document.fonts.ready.then(()=>{if(!disposed)schedule();});
  fit();return()=>{disposed=true;cancelAnimationFrame(frame);observer.disconnect();images.forEach(img=>img.removeEventListener("load",schedule));};
 },[page,chapter,language]);
 return <article className="tfm-manual" data-i18n-ignore aria-label={tr("Manuel de l’Amiral","Admiral’s manual")}>
 <header className="tfm-header"><div className="tfm-command-bar">{onBack?<button className="tfm-back" style={{backgroundImage:`url("${import.meta.env.BASE_URL}assets/hud/thunderfighter/v2/tf-nav-back.png")`}} onClick={onBack} aria-label={tr("Retour à Thunderfighter","Back to Thunderfighter")}>←</button>:null}<WorldLogo slug="thunderfighter" title="Thunderfighter"/><h1 id={onBack?"game-title":undefined}>{tr("Manuel de l’Amiral","Admiral’s manual")}</h1></div></header>
 <section className="tfm-paper" style={{backgroundImage:`linear-gradient(#081b2ac0,#081b2ae8),url("${asset("terminal-texture.png")}")`}}><div ref={body} className="tfm-content" tabIndex={0} aria-label={tr("Page de lecture","Reading page")}><div ref={inner}><h2 ref={heading} tabIndex={-1}>{copy?.title??tr("Table des matières","Contents")}</h2>
 {current&&copy?<><p className="tfm-intro">{copy.intro}</p><img className="tfm-separator" src={asset("tactical-separator.svg")} alt=""/><div className="tfm-copy">{copy.body.split(/(?<=[.!?])\s+/).map((s,i)=><p key={i}>{s}</p>)}</div><Visual visual={current.visual} language={language}/><aside className="tfm-tip"><b><span aria-hidden="true">◇ </span>{tr("Conseil tactique","Tactical advice")}</b><p>{copy.tip}</p></aside></>:<><p className="tfm-intro">{tr("Doctrine de combat spatial et opérations tactiques","Space combat doctrine and tactical operations")}</p><nav className="tfm-toc" aria-label={tr("Sommaire","Contents")}>{chapters.map((c,i)=><section key={i}><h3><button className="tfm-chapter-toggle" aria-expanded={chapter===i} aria-controls={"tfm-chapter-"+i} onClick={()=>{playThunderSound("button");setChapter(chapter===i?null:i);}}><img src={asset("icon-"+icons[i]+".svg")} alt=""/><span>{i+1}. {c[language==="fr"?0:1]}</span><small>{chapter===i?"−":"+"}</small></button></h3><div id={"tfm-chapter-"+i} hidden={chapter!==i}>{pages.filter(p=>p.chapter===i+1).map(p=><button className="tfm-page-link" key={p.id} onClick={()=>{playThunderSound("button");setPage(p.id);}}>{p[language==="fr"?"fr":"en"].title} ›</button>)}</div></section>)}</nav></>}
 </div></div></section><div className="tfm-dock"><footer className="tfm-pagination">{current?tr("Chapitre","Chapter")+" "+current.chapter+"/9 · "+tr("Page","Page")+" "+(index+1)+"/33":"Gridcannon V2 · Tom Francis (2019)"}</footer>
 {current?<nav className="tfm-nav" aria-label={tr("Pages","Pages")}><button disabled={index===0} onClick={()=>{playThunderSound("button");setPage(pages[index-1].id);}}>‹ {tr("Précédent","Previous")}</button><button onClick={()=>{playThunderSound("button");setPage(null);}}>{tr("Sommaire","Contents")}</button><button disabled={index===pages.length-1} onClick={()=>{playThunderSound("button");setPage(pages[index+1].id);}}>{tr("Suivant","Next")} ›</button></nav>:null}</div></article>;
}
