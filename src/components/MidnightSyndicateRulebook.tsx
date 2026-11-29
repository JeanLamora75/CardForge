import {playMidnightSound} from "../application/midnight-audio.ts";
import {useEffect,useRef,useState} from "react";
import type {Locale} from "../i18n/language.ts";
import {midnightCardArt} from "../application/midnight-card-art.ts";
import {midnightManualChapters as chapters,midnightManualPages as pages} from "../application/midnight-manual.ts";
import "./MidnightSyndicateRulebook.css";
const art=(category:string,name:string)=>import.meta.env.BASE_URL+"art/"+category+"/midnight-syndicate/"+name+".webp";
const original=(name:string)=>import.meta.env.BASE_URL+"assets/manual/midnight-syndicate/"+name+".png";
const paper=(name:string)=>"url("+original(name)+")";
function Card({id,language}:{id:string;language:Locale}){
 const c=midnightCardArt[id];
 return <figure className="msm-card"><div className="msm-card-face"><img src={art("cards",c?c.file:"back")} alt=""/>{c?<><img className="msm-card-frame" src={art("cards","front-"+c.frame)} alt=""/><b>{c.value}</b></>:null}</div><figcaption>{c?c[language]:language==="fr"?"Cachée":"Hidden"}</figcaption></figure>;
}
function Visual({index,language}:{index:number;language:Locale}){
 const t=(fr:string,en:string)=>language==="fr"?fr:en;
 const row=(ids:readonly string[])=><div className={"msm-cards"+(ids.length>4?" msm-many":"")}>{ids.map((id,i)=><Card key={id+i} id={id} language={language}/>)}</div>;
 const diagram=(a:readonly string[],b:readonly string[],label:string)=><div className="msm-diagram">{row(a)}<strong>↓ {label}</strong>{row(b)}</div>;
 switch(index){
 case 0:return <img className="msm-scene" src={art("boards","portrait")} alt={t("Ville nocturne","City at night")}/>;
 case 1:return <div className="msm-example">{row(["back","back"])}<strong>36 + 12 + 4 + 1 = 53</strong></div>;
 case 3:return <div className="msm-loop" aria-label={t("Avancer de deux positions","Advance two positions")}><div>A · B · C · D · E</div><b>↓ +2</b><div>C · D · E · A · B</div></div>;
 case 9:return diagram(["back","back"],["hearts-4","clubs-6"],t("Observer","Observe"));
 case 11:return <div className="msm-loop"><div>0 · 1 · <b>2</b> · 3 · 4 · 5</div><b>↓ +2</b><div><b>2</b> · 3 · 4 · 5 · 0 · 1</div></div>;
 case 12:return <div className="msm-example">{row(pages[index].cards)}<div className="msm-outcomes">{t("Cachée : rien · Lieu / preuve : dossier · Menace : défaite · Exfiltration : 4 preuves","Hidden: nothing · Location / evidence: dossier · Threat: defeat · Extraction: 4 evidence")}</div></div>;
 case 13:return <div className="msm-icons">{["route","loot","inspect"].map((v,i)=><figure key={v}><img src={art("icons",v)} alt=""/><figcaption>{[t("Parcours","Route"),t("Pistes","Leads"),t("Inspecter","Inspect")][i]}</figcaption></figure>)}</div>;
 case 14:case 15:return <div className="msm-transfer">{index===14?row(["hearts-4"]):<div className="msm-slot">{t("Note","Note")} 4</div>}<b aria-hidden="true">→</b>{index===14?<div className="msm-slot">{t("Note libre","Empty note")}</div>:row(["hearts-4"])}</div>;
 case 16:return <div className="msm-example">{row(["hearts-4","clubs-6","diamonds-5"])}<strong>{t("Notes","Notes")} 3/3</strong></div>;
 case 17:return <div className="msm-example">{row(["joker-1"])}<strong>{t("Preuves","Evidence")} 4/4</strong></div>;
 case 18:return <div className="msm-scenes"><img className="msm-scene" src={art("boards","ms-m01-le-parrain-portrait")} alt={t("Menace","Threat")}/><img className="msm-scene" src={art("boards","dead-end-portrait")} alt={t("Impasse","Dead end")}/></div>;
 case 19:return <div className="msm-loop"><strong>4 + 3 = 7</strong><span>{t("Preuves + lieux = score","Evidence + locations = score")}</span></div>;
 case 20:return <div className="msm-example">{row(["hearts-2","hearts-4","hearts-11","back","clubs-6"])}<strong>{t("+2 : défaite · +4 : piste","+2: defeat · +4: lead")}</strong></div>;
 case 21:return <div className="msm-example">{row(["hearts-11","clubs-2","spades-13","back"])}<strong>{t("Restituer la note 4","Return note 4")} ↓</strong>{row(["diamonds-4","hearts-11","clubs-2","spades-13","back"])}</div>;
 case 23:return <div className="msm-loop"><b>✓ {t("Inspecter","Inspect")} · ✓ {t("Comparer","Compare")}</b><b>✓ {t("Preuves","Evidence")} 4/4</b></div>;
 default:return row(pages[index].cards);
 }
}
export default function MidnightSyndicateRulebook({language="fr",onBack,embedded=false}:{language?:Locale;onBack?:()=>void;embedded?:boolean}){
 const t=(fr:string,en:string)=>language==="fr"?fr:en;
 const [index,setIndex]=useState(-2),[chapter,setChapter]=useState<number|null>(null);
 const heading=useRef<HTMLHeadingElement>(null),content=useRef<HTMLDivElement>(null);
 const page=pages[index],copy=page?.[language];
 useEffect(()=>{content.current?.scrollTo(0,0);heading.current?.focus({preventScroll:true});},[index,chapter]);
 function contents(){playMidnightSound("page");setIndex(-1);setChapter(null);}
 return <article className={"msm-manual"+(embedded?" msm-embedded":"")} data-i18n-ignore aria-label={t("Dossier d’enquête","Investigation dossier")}>
 <header className="msm-header">{onBack?<button type="button" onClick={onBack} aria-label={t("Retour à Midnight Syndicate","Back to Midnight Syndicate")}>←</button>:null}<img src={art("logos","board")} alt="Midnight Syndicate"/></header>
 <section className={"msm-paper"+(index===-2?" msm-cover":"")} style={{backgroundImage:paper(index===-2?"dossier-cover-folder":"dossier-paper")}}>
 <div className="msm-content" ref={content}>
 {index===-2?<div className="msm-cover-copy"><img className="msm-cover-art" src={art("boards","portrait")} alt=""/><h1 ref={heading} tabIndex={-1}>{t("Dossier d’enquête","Investigation dossier")}</h1><p>{t("Manuel de règles","Rulebook")}</p><span className="msm-stamp">{t("CONFIDENTIEL","CONFIDENTIAL")}</span><button type="button" onClick={contents}>{t("Commencer la lecture","Start reading")} ›</button></div>:index===-1?<><h2 ref={heading} tabIndex={-1}>{t("Sommaire","Contents")}</h2><nav className="msm-toc" aria-label={t("Sommaire","Contents")}>{chapters.map((c,i)=><section key={i}><button type="button" aria-expanded={chapter===i} onClick={()=>{playMidnightSound("page");setChapter(chapter===i?null:i);}}><img src={art("icons",c[2])} alt=""/><span>{["I","II","III","IV","V","VI","VII","VIII"][i]}. {c[language==="fr"?0:1]}</span><b>{chapter===i?"−":"+"}</b></button>{chapter===i?<div className="msm-page-links">{pages.map((p,n)=>p.chapter===i+1?<button type="button" key={p.id} onClick={()=>{playMidnightSound("page");setIndex(n);}}>{p[language].title} <span>{n+1}</span></button>:null)}</div>:null}</section>)}</nav></>:page&&copy?<><div className="msm-chapter">{t("Chapitre","Chapter")} {page.chapter}/8</div><h2 ref={heading} tabIndex={-1}>{copy.title}</h2><div className="msm-body"><p>{copy.body}</p><Visual index={index} language={language}/></div><aside className="msm-tip"><b>{t("Note de l’inspecteur","Inspector’s note")}</b><span>{copy.tip}</span></aside></>:null}
 </div>{page?<div className="msm-pagination">{t("Page","Page")} {index+1}/{pages.length}</div>:null}</section>
 {page?<nav className="msm-nav" aria-label={t("Pages","Pages")}><button type="button" disabled={index===0} onClick={()=>{playMidnightSound("page");setIndex(i=>i-1);}}>‹ {t("Précédent","Previous")}</button><button type="button" onClick={contents}>{t("Sommaire","Contents")}</button><button type="button" disabled={index===pages.length-1} onClick={()=>{playMidnightSound("page");setIndex(i=>i+1);}}>{t("Suivant","Next")} ›</button></nav>:index===-1?<button className="msm-cover-return" type="button" onClick={()=>{playMidnightSound("page");setIndex(-2);}}>{t("Couverture","Cover")}</button>:null}
 <footer>{t("D’après","Based on")} Loot the Loop · Wil Su · Isaludo Beta 1.11</footer></article>;
}
