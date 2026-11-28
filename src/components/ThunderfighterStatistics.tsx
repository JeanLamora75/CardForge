import {useEffect,useRef} from "react";
import type {Locale} from "../i18n/language.ts";
import type {GameStatistics} from "../ports/local-storage.ts";
import {statisticsOverview} from "../application/statistics-overview.ts";
import {WorldLogo} from "./ImmersiveMenu";
import victory from "../assets/thunderfighter-medal-win.svg";
import defeat from "../assets/thunderfighter-medal-loss.svg";
import "./ThunderfighterStatistics.css";

const hud=(name:string)=>import.meta.env.BASE_URL+"assets/hud/thunderfighter/v2/"+name+".png";
export default function ThunderfighterStatistics({language,statistics,pending,error,onBack,onSettings}:{language:Locale;statistics:GameStatistics|null;pending:boolean;error:boolean;onBack:()=>void;onSettings:()=>void}){
 const tr=(fr:string,en:string)=>language==="fr"?fr:en;
 const heading=useRef<HTMLHeadingElement>(null);
 useEffect(()=>{heading.current?.focus({preventScroll:true});},[]);
 const s=statisticsOverview(statistics),format=(n:number)=>new Intl.NumberFormat(language).format(n);
 const results=[{key:"won",label:tr("Victoires","Victories"),value:s.won,art:victory},{key:"lost",label:tr("Défaites","Defeats"),value:s.lost,art:defeat},{key:"abandoned",label:tr("Abandons","Abandoned"),value:s.abandoned,art:null}];
 return <article className="tf-stat" data-i18n-ignore aria-labelledby="game-title">
 <header className="tf-stat-header"><button type="button" aria-label={tr("Retour à Thunderfighter","Back to Thunderfighter")} onClick={onBack}><img src={hud("tf-nav-back")} alt=""/></button><WorldLogo slug="thunderfighter" title="Thunderfighter"/><button type="button" onClick={onSettings} aria-label={tr("Paramètres","Settings")}><img src={hud("tf-nav-settings")} alt=""/></button></header>
 <div className="tf-stat-title"><small>{tr("Archives du commandement","Command archives")}</small><h1 id="game-title" ref={heading} tabIndex={-1}>{tr("Bilan opérationnel","Operational report")}</h1></div>
 {pending||error?<p className="tf-stat-message" role={error?"alert":"status"}>{error?tr("Archives indisponibles. Impossible de lire les statistiques locales.","Archives unavailable. Local statistics could not be read."):tr("Consultation des archives…","Retrieving archives…")}</p>:
 <div className="tf-stat-panel" data-ready="true" style={{backgroundImage:"linear-gradient(#081b2ae8,#081b2af5),url("+import.meta.env.BASE_URL+"assets/manual/thunderfighter/tf-manual-terminal-texture.png)"}}>
 <section className="tf-stat-total"><svg viewBox="0 0 80 80" aria-hidden="true"><path d="M40 3L73 21V59L40 77L7 59V21Z" fill="#102e40" stroke="#75d8f7" strokeWidth="2"/>{[12,23,30].map(r=><circle key={r} cx="40" cy="40" r={r} fill="none" stroke="#4485a4"/>)}<path d="M10 40H70M40 10V70" stroke="#4485a4"/><path d="M40 40L59 19" stroke="#a7f1ff" strokeWidth="2"/><circle cx="40" cy="40" r="3" fill="#a7f1ff"/></svg><h2>{tr("Missions clôturées","Closed missions")}</h2><strong data-stat="total">{format(s.total)}</strong><small>{tr("Terminées ou abandonnées","Finished or abandoned")}</small>{s.total===0?<p>{tr("Amiral, votre première mission vous attend.","Admiral, your first mission awaits.")}</p>:null}</section>
 <dl className="tf-stat-results">{results.map(r=><div key={r.key} className={"tf-stat-result "+r.key}><dt>{r.art?<img src={r.art} alt=""/>:<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 3L59 18V46L32 61L5 46V18Z" fill="#30291d" stroke="currentColor" strokeWidth="2"/><path d="M22 48V16M23 17C32 10 37 24 48 17V34C37 41 32 27 23 34" fill="none" stroke="currentColor" strokeWidth="3"/></svg>}{r.label}</dt><dd data-stat={r.key}>{format(r.value)}</dd></div>)}</dl>
 <section className="tf-stat-performance"><h2>{tr("Efficacité opérationnelle","Operational effectiveness")}</h2><div className="tf-stat-gauge"><svg viewBox="0 0 260 145" aria-hidden="true"><path d="M12 130A118 118 0 0 1 248 130" fill="none" stroke="#42677d" strokeWidth="2"/><path d="M25 130A105 105 0 0 1 235 130" fill="none" stroke="#203c4e" strokeWidth="10"/>{Array.from({length:21},(_,i)=>{const a=Math.PI+i*Math.PI/20,r=i%5===0?83:92;return <line key={i} x1={130+100*Math.cos(a)} y1={130+100*Math.sin(a)} x2={130+r*Math.cos(a)} y2={130+r*Math.sin(a)} stroke={i%5===0?"#9ddcf1":"#527d91"} strokeWidth={i%5===0?2:1}/>})}<g fill="#b9dbea" fontSize="11" textAnchor="middle"><text x="48" y="124">0</text><text x="130" y="57">50</text><text x="212" y="124">100</text></g>{s.rate!==null?<g className="tf-stat-needle" data-rate={s.rate} transform={"rotate("+s.rate*180+" 130 130)"}><path d="M130 126L34 130L130 134Z" fill="#ffca8a"/></g>:null}<circle cx="130" cy="130" r="6" fill="#8cd8ee"/></svg><strong data-stat="rate">{s.rateLabel}</strong></div><p data-stat="ratio">{s.completed?tr(format(s.won)+(s.won===1?" victoire sur ":" victoires sur ")+format(s.completed),format(s.won)+(s.won===1?" victory out of ":" victories out of ")+format(s.completed)):tr("Aucune mission achevée","No completed missions")}</p><small>{tr("Hors abandons et entraînements","Excluding withdrawals and training")}</small></section>
 <section className="tf-stat-distribution"><h2>{tr("Répartition des missions","Mission distribution")}</h2><div className="tf-stat-bar" aria-hidden="true">{results.map((r,i)=><span key={r.key} className={r.key} style={{width:s.shares[i]*100+"%"}}/>)}</div><ul>{results.map((r,i)=><li key={r.key} className={r.key}><span>{r.label}</span><b>{s.total?format(Math.round(s.shares[i]*100))+" %":"—"}</b></li>)}</ul></section>
 </div>}
 <footer>{tr("Archives locales · Données enregistrées sur cet appareil","Local archives · Data stored on this device")}</footer></article>;
}
