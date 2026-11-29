import {useEffect,useRef,useState} from "react";
import type {Locale} from "../i18n/language.ts";
import {grimCardView,grimCardBack} from "../application/grim-delve-art.ts";
import {grimManualChapters,grimManualPages} from "../application/grim-delve-manual.ts";
import {playGrimSound,setGrimReading} from "../application/grim-delve-audio.ts";
import "./GrimDelveRulebook.css";
const art=(path:string)=>import.meta.env.BASE_URL+"art/"+path;
const manual=(path:string)=>import.meta.env.BASE_URL+"assets/manual/grim-delve/"+path+".png";
function Card({id,language}:{id:string;language:Locale}){
 const c=grimCardView(id,language);
 return <figure className="gdm-card"><div className="gdm-card-picture"><img src={art(c.illustration)} alt=""/><img className="gdm-card-frame" src={art(c.frame)} alt=""/><b>{c.value}</b>{c.emblem?<img className="gdm-emblem" src={art(c.emblem)} alt=""/>:null}</div><figcaption>{c.title}<small>{c.factionName} · {c.value}</small></figcaption></figure>;
}
function Visual({kind,language}:{kind:string;language:Locale}){
 const fr=language==="fr",t=(a:string,b:string)=>fr?a:b;
 const cards=(ids:string[])=> <div className="gdm-cards">{ids.map(id=><Card key={id} id={id} language={language}/>)}</div>;
 if(kind==="scene")return <div className="gdm-scene" role="img" aria-label={t("Entrée du donjon","Dungeon entrance")} style={{backgroundImage:"url("+manual("expedition")+")"}}/>;
 if(kind==="setup")return <div className="gdm-setup">{["hearts-11","diamonds-12","clubs-13","spades-13"].map(id=><div key={id}><div className="gdm-hidden"><img src={art(grimCardBack)} alt=""/><img src={art(grimCardBack)} alt=""/></div><Card id={id} language={language}/></div>)}</div>;
 if(kind==="valid"||kind==="invalid")return <div className="gdm-example">{cards(["spades-13"])}{cards(kind==="valid"?["hearts-8","clubs-5","spades-2"]:["hearts-5","clubs-5","spades-2"])}<strong className={kind==="valid"?"gdm-good":"gdm-bad"}>{kind==="valid"?t("8 + 5 = 13 · Attaque réussie","8 + 5 = 13 · Successful attack"):t("5 + 5 = 10 · Attaque refusée","5 + 5 = 10 · Rejected attack")}</strong>{kind==="invalid"?<p>{t("8 + 5 = 13, mais un déclencheur Orc est aussi refusé.","8 + 5 = 13, but an Orc trigger is also rejected.")}</p>:null}</div>;
 if(kind==="damage")return <div className="gdm-damage" aria-label={t("Sept dégâts","Seven damage")}>{Array.from({length:7},(_,i)=><img key={i} src={art("hud/grim-delve/heart-filled.webp")} alt=""/>)}<strong>7 / 7</strong></div>;
 if(kind==="score")return <div className="gdm-score"><img src={art(grimCardBack)} alt=""/><strong>5</strong><span>{t("5 cartes en pioche = score 5","5 cards in draw pile = score 5")}</span></div>;
 return cards(kind.split(","));
}
export default function GrimDelveRulebook({language,onBack,embedded=false}:{language:Locale;onBack?:()=>void;embedded?:boolean}){
 const fr=language==="fr",t=(a:string,b:string)=>fr?a:b;
 const [index,setIndex]=useState(-1),[tocPart,setTocPart]=useState(0);
 const heading=useRef<HTMLHeadingElement>(null);
 const page=grimManualPages[index];
 useEffect(()=>{heading.current?.focus({preventScroll:true});},[index,tocPart]);
 useEffect(()=>{if(embedded){setGrimReading(true);return ()=>setGrimReading(false);}},[embedded]);
 function turn(next:number){playGrimSound("page");setIndex(next);}
 function contents(){turn(-1);setTocPart(0);}
 return <article className={"gdm-book"+(embedded?" gdm-embedded":"")} data-i18n-ignore aria-label={t("Le Grimoire des profondeurs","The Grimoire of the Depths")} style={{backgroundImage:"url("+manual("leather-texture")+")"}}>
 <header className="gdm-header">{onBack?<button type="button" onClick={onBack} aria-label={t("Retour","Back")}>←</button>:null}<img src={art("logos/grim-delve/board.webp")} alt="Grim Delve"/></header>
 <section className="gdm-paper" style={{backgroundImage:"url("+manual("page-frame")+"), url("+manual("parchment-texture")+")"}}>
 {page?<><div className="gdm-chapter">{t("Chapitre","Chapter")} {page[0]} / 8 · {grimManualChapters[page[0]-1][fr?0:1]}</div><h2 ref={heading} tabIndex={-1}>{page[fr?1:2]}</h2><div className="gdm-page-body"><Visual kind={page[5]} language={language}/><p>{page[fr?3:4]}</p></div><div className="gdm-page-no">{index+1} / {grimManualPages.length}</div></>:<><h2 ref={heading} tabIndex={-1}>{t("Le Grimoire des profondeurs","The Grimoire of the Depths")}</h2><nav className="gdm-toc" aria-label={t("Sommaire","Contents")}>{grimManualChapters.slice(tocPart*4,tocPart*4+4).map((c,i)=>{const n=tocPart*4+i;return <button key={n} type="button" onClick={()=>turn(grimManualPages.findIndex(p=>p[0]===n+1))}><b>{["I","II","III","IV","V","VI","VII","VIII"][n]}</b><span>{c[fr?0:1]}</span><span aria-hidden="true">›</span></button>;})}</nav><div className="gdm-toc-nav"><button type="button" disabled={tocPart===0} onClick={()=>{playGrimSound("page");setTocPart(0);}}>‹</button><span>{t("Sommaire","Contents")} {tocPart+1}/2</span><button type="button" disabled={tocPart===1} onClick={()=>{playGrimSound("page");setTocPart(1);}}>›</button></div></>}
 </section>
 {page?<nav className="gdm-nav" aria-label={t("Pages","Pages")}><button type="button" disabled={index===0} onClick={()=>turn(index-1)}>{t("Précédent","Previous")}</button><button type="button" onClick={contents}>{t("Sommaire","Contents")}</button><button type="button" disabled={index===grimManualPages.length-1} onClick={()=>turn(index+1)}>{t("Suivant","Next")}</button></nav>:null}
 <footer>{t("D’après","Based on")} Clear the Dungeon Classic 1.1.0 · Mark S. Ball</footer>
 </article>;
}
