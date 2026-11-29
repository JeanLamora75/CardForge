import {useEffect,useRef,useState} from "react";
import type {Locale} from "../i18n/language.ts";
import {grimCardView,grimCardBack} from "../application/grim-delve-art.ts";
import {grimManualChapters,grimManualPages,grimManualChapterDetails,grimManualTakeaways,grimManualTips,grimManualLayouts} from "../application/grim-delve-manual.ts";
import {playGrimSound,setGrimReading} from "../application/grim-delve-audio.ts";
import "./GrimDelveRulebook.css";
const art=(path:string)=>import.meta.env.BASE_URL+"art/"+path;
const manual=(path:string)=>import.meta.env.BASE_URL+"assets/manual/grim-delve/"+path+".png";
function ChapterIcon({index,path}:{index:number;path:string}){
 if(![3,4,5,7].includes(index))return <img className="gdm-toc-icon" src={art(path)} alt=""/>;
 return <svg className="gdm-toc-icon" viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="#926022" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
 {index===3?<g fill="#d9b36c"><rect x="4" y="7" width="15" height="21" rx="2" transform="rotate(-12 11 17)"/><rect x="12" y="4" width="15" height="22" rx="2"/><path d="M19.5 9l4 6-4 6-4-6z" fill="#795029"/></g>:index===4?<g><path d="M5 4l6 2 16 17-4 4L6 10zM27 4l-6 2L5 23l4 4 17-17z" fill="#dbb778"/><path d="M3 20l9 9M20 29l9-9"/></g>:index===5?<g fill="#d9b36c"><path d="M16 2l3.5 9.5L29 15l-9.5 3.5L16 28l-3.5-9.5L3 15l9.5-3.5z"/><path d="M26 2v7M22.5 5.5h7"/></g>:<g fill="#d9b36c"><path d="M9 5h14v8c0 5-3 8-7 8s-7-3-7-8zM9 8H3v3c0 5 3 7 7 7M23 8h6v3c0 5-3 7-7 7M16 21v6M9 28h14"/></g>}
 </svg>;
}
function Card({id,language,horizontal=false}:{id:string;language:Locale;horizontal?:boolean}){
 const c=grimCardView(id,language);
 return <figure className={"gdm-card"+(horizontal?" gdm-card-horizontal":"")} data-kind={c.monster?"monster":"power"}><div className="gdm-card-picture"><img src={art(c.illustration)} alt=""/><img className="gdm-card-frame" src={art(c.frame)} alt=""/><b>{c.value}</b>{c.emblem?<img className="gdm-emblem" src={art(c.emblem)} alt=""/>:null}</div><figcaption>{c.title}<small>{c.factionName} · {c.monster?(language==="fr"?"Rés.":"Res."):(language==="fr"?"Pui.":"Pow.")} {c.value}</small></figcaption></figure>;
}
function Visual({kind,language,index}:{kind:string;language:Locale;index:number}){
 const fr=language==="fr",t=(a:string,b:string)=>fr?a:b;
 const cards=(ids:string[])=> <div className="gdm-cards">{ids.map(id=><Card key={id} id={id} language={language}/>)}</div>;
 if(kind==="scene")return <div className="gdm-scene" role="img" aria-label={t("Entrée du donjon","Dungeon entrance")} style={{backgroundImage:"url("+manual("expedition")+")"}}/>;
 if(kind==="setup")return <div className="gdm-setup">{["hearts-11","diamonds-12","clubs-13","spades-13"].map(id=><div key={id}><div className="gdm-hidden"><img src={art(grimCardBack)} alt=""/><img src={art(grimCardBack)} alt=""/></div><Card id={id} language={language}/></div>)}</div>;
 const label=(fr:string,en:string)=> <span className="gdm-diagram-label">{t(fr,en)}</span>;
 if(index===10||index===11)return <div className="gdm-diagram"><div className="gdm-target">{label("Cible · Résistance 13","Target · Resistance 13")}<Card id="spades-13" language={language} horizontal/></div><div className="gdm-arrow" aria-hidden="true">↑</div><div className="gdm-equation"><Card id={index===10?"hearts-3":"hearts-8"} language={language}/><b>+</b>{index===10?<div className="gdm-placeholder"><strong>10</strong><small>{t("Maximum possible","Possible maximum")}</small></div>:<Card id="clubs-5" language={language}/>}<b>= 13 ✓</b></div></div>;
 if(kind==="valid"||kind==="invalid"||index===18){const bad=kind==="invalid",joker=index===18;return <div className="gdm-diagram"><div className="gdm-target">{label("Cible · Résistance 13","Target · Resistance 13")}<Card id="spades-13" language={language} horizontal/></div><div className="gdm-arrow" aria-hidden="true">↑</div><div className="gdm-attack-groups"><div className="gdm-power-group">{label("Puissance","Power")}<div className="gdm-equation"><Card id={bad?"hearts-5":joker?"joker-1":"hearts-8"} language={language}/><b>+</b><Card id={joker?"hearts-3":"clubs-5"} language={language}/></div><strong className={bad?"gdm-bad":"gdm-good"}>{bad?"5 + 5 = 10 ✗":joker?"10 + 3 = 13 ✓":"8 + 5 = 13 ✓"}</strong></div><div className="gdm-trigger-group">{label("Déclencheur","Trigger")}<Card id={bad?"clubs-2":joker?"joker-2":"spades-2"} language={language}/><strong className={bad?"gdm-bad":"gdm-good"}>{bad?t("Faction différente ✗","Wrong faction ✗"):joker?t("Joker ✓","Joker ✓"):t("Même faction ✓","Matching faction ✓")}</strong></div></div>{bad?<small>{t("Même avec 13 de puissance, ce déclencheur Orc serait refusé.","Even with 13 power, this Orc trigger would be rejected.")}</small>:null}</div>;}
 if(index===14)return <div className="gdm-attack-groups gdm-parallel">{[["hearts-11","hearts-8"],["spades-13","clubs-5"]].map((ids,i)=><div className="gdm-power-group" key={i}>{label("Cible "+(i+1),"Target "+(i+1))}<Card id={ids[0]} language={language} horizontal/><span aria-hidden="true">↑</span><Card id={ids[1]} language={language} horizontal/></div>)}</div>;
 if(index===15)return <div className="gdm-diagram gdm-return-diagram"><div className="gdm-return-zones"><section>{label("Votre main","Your hand")}<Card id="hearts-8" language={language}/></section><b aria-hidden="true">↔</b><section>{label("Attaque en préparation","Prepared attack")}<Card id="spades-13" language={language}/></section></div><strong>{t("Pose de la main actuelle · reprise si légale","Current-hand placement · return if legal")}</strong></div>;
 if(index===16)return <div className="gdm-diagram">{cards(["hearts-8","clubs-5"])}<div className="gdm-flow"><span>{t("Main actuelle","Current hand")}</span><b aria-hidden="true">→</b><span>{t("Clôture : poses verrouillées","Close: placements locked")}</span></div></div>;
 if(index===19)return <div className="gdm-diagram">{cards(["hearts-2"])}<div className="gdm-flow"><span>{t("Défausse","Discard")}</span><b aria-hidden="true">→</b><img src={art("hud/grim-delve/heart-filled.webp")} alt=""/><strong>+1</strong></div></div>;
 if(index===21)return <div className="gdm-diagram gdm-victory"><img className="gdm-outcome" src={art("banners/grim-delve/end-victory.webp")} alt={t("Victoire dans le donjon","Victory in the dungeon")}/><strong>12 / 12</strong></div>;
 if(kind==="damage")return <div className="gdm-damage" aria-label={t("Sept dégâts","Seven damage")}>{Array.from({length:7},(_,i)=><img key={i} src={art("hud/grim-delve/heart-filled.webp")} alt=""/>)}<strong>7 / 7</strong></div>;
 if(kind==="score")return <div className="gdm-score"><img src={art(grimCardBack)} alt=""/><strong>5</strong><span>{t("5 cartes en pioche = score 5","5 cards in draw pile = score 5")}</span></div>;
 return cards(kind.split(","));
}
export default function GrimDelveRulebook({language,onBack,embedded=false}:{language:Locale;onBack?:()=>void;embedded?:boolean}){
 const fr=language==="fr",t=(a:string,b:string)=>fr?a:b;
 const [index,setIndex]=useState(-1);
 const heading=useRef<HTMLHeadingElement>(null);
 const page=grimManualPages[index];
 useEffect(()=>{heading.current?.focus({preventScroll:true});},[index]);
 useEffect(()=>{if(embedded){setGrimReading(true);return ()=>setGrimReading(false);}},[embedded]);
 function turn(next:number){playGrimSound("page");setIndex(next);}
 function contents(){turn(-1);}
 return <article className={"gdm-book"+(embedded?" gdm-embedded":"")+(page?"":" gdm-contents-page")} data-i18n-ignore aria-label={t("Le Grimoire des profondeurs","The Grimoire of the Depths")} style={{backgroundImage:"url("+manual("leather-texture")+")"}}>
 <header className="gdm-header">{onBack?<button type="button" onClick={onBack} aria-label={t("Retour","Back")}><img src={art("icons/grim-delve/back.webp")} alt=""/></button>:null}<img src={art("logos/grim-delve/board.webp")} alt="Grim Delve"/></header>
 <section className="gdm-paper" style={{backgroundImage:"url("+manual("page-frame")+"), url("+manual("parchment-texture")+")"}}>
 {page?<><div className="gdm-chapter">{t("Chapitre","Chapter")} {page[0]} / 8 · {grimManualChapters[page[0]-1][fr?0:1]}</div><h2 ref={heading} tabIndex={-1}>{page[fr?1:2]}</h2><div className="gdm-page-body" data-layout={grimManualLayouts[index]} data-page={index+1}><div className="gdm-visual"><Visual kind={page[5]} language={language} index={index}/></div><div className="gdm-copy"><p className="gdm-rule">{page[fr?3:4]}</p><div className="gdm-takeaway"><b>{t("À retenir","Remember")}</b> · {grimManualTakeaways[index][fr?0:1]}</div><div className="gdm-tip"><b>{t("Conseil","Tip")}</b> · {grimManualTips[index][fr?0:1]}</div></div></div><div className="gdm-page-no"><span>{index+1} / {grimManualPages.length}</span></div></>:<><h2 ref={heading} tabIndex={-1}>{t("Le Grimoire des profondeurs","The Grimoire of the Depths")}</h2><nav className="gdm-toc" aria-label={t("Sommaire","Contents")}>{grimManualChapters.map((c,n)=><button key={n} type="button" onClick={()=>turn(grimManualPages.findIndex(p=>p[0]===n+1))}><b>{["I","II","III","IV","V","VI","VII","VIII"][n]}</b><ChapterIcon index={n} path={grimManualChapterDetails[n][2]}/><span>{c[fr?0:1]}<small>{grimManualChapterDetails[n][fr?0:1]}</small></span><span aria-hidden="true">›</span></button>)}</nav></>}

 </section>
 {page?<nav className="gdm-nav" aria-label={t("Pages","Pages")}><button style={{backgroundImage:"url("+art("buttons/grim-delve/primary.webp")+")"}} type="button" disabled={index===0} onClick={()=>turn(index-1)}>{t("Précédent","Previous")}</button><button style={{backgroundImage:"url("+art("buttons/grim-delve/primary.webp")+")"}} type="button" onClick={contents}>{t("Sommaire","Contents")}</button><button style={{backgroundImage:"url("+art("buttons/grim-delve/primary.webp")+")"}} type="button" disabled={index===grimManualPages.length-1} onClick={()=>turn(index+1)}>{t("Suivant","Next")}</button></nav>:null}
 <footer>{t("D’après","Based on")} Clear the Dungeon Classic 1.1.0 · Mark S. Ball</footer>
 </article>;
}
