import {useEffect,useRef} from "react";
import type {Locale} from "../i18n/language.ts";
import type {GameStatistics} from "../ports/local-storage.ts";
import {statisticsOverview} from "../application/statistics-overview.ts";
import "./GrimDelveStatistics.css";
const asset=(name:string)=>import.meta.env.BASE_URL+"assets/statistics/grim-delve/"+name+".png";
const art=(name:string)=>import.meta.env.BASE_URL+"art/"+name+".webp";
export default function GrimDelveStatistics({language,statistics,pending,error,onBack,onSettings}:{language:Locale;statistics:GameStatistics|null;pending:boolean;error:boolean;onBack:()=>void;onSettings:()=>void}){
 const tr=(fr:string,en:string)=>language==="fr"?fr:en;
 const h=useRef<HTMLHeadingElement>(null);useEffect(()=>{h.current?.focus({preventScroll:true});},[]);
 const s=statisticsOverview(statistics),num=new Intl.NumberFormat(language),pct=new Intl.NumberFormat(language,{style:"percent",maximumFractionDigits:1});
 const rateTone=s.rate===null?"neutral":s.rate<.25?"low":s.rate<.6?"mid":"high";
 const ratio=s.completed?tr(`${num.format(s.won)} ${s.won<=1?"victoire":"victoires"} sur ${num.format(s.completed)} ${s.completed===1?"expédition achevée":"expéditions achevées"}`,`${num.format(s.won)} ${s.won===1?"victory":"victories"} out of ${num.format(s.completed)} completed ${s.completed===1?"expedition":"expeditions"}`):tr("Aucune expédition achevée","No completed expeditions");
 const rows=[{id:"won",name:tr("Victoires","Victories"),n:s.won,img:"victory-chalice"},{id:"lost",name:tr("Défaites","Defeats"),n:s.lost,img:"defeat-skull"},{id:"abandoned",name:tr("Abandons","Withdrawals"),n:s.abandoned,img:"abandoned-shield"}];
 return <article className="gds-sanctuary" data-i18n-ignore aria-labelledby="game-title" style={{backgroundImage:"linear-gradient(#100b0822,#100b0855),url("+asset("sanctuary")+")"}}>
 <div className="gds-torchlight" aria-hidden="true"/><header className="gds-header"><button type="button" onClick={onBack} aria-label={tr("Retour à Grim Delve","Back to Grim Delve")}><img src={art("icons/grim-delve/back")} alt=""/></button><img src={art("logos/grim-delve/board")} alt="Grim Delve"/><button type="button" onClick={onSettings} aria-label={tr("Paramètres","Settings")}><img src={art("icons/grim-delve/settings")} alt=""/></button></header>
 <h1 id="game-title" ref={h} tabIndex={-1}>{tr("Les Chroniques des profondeurs","Chronicles of the Depths")}</h1>
 {pending||error?<p className="gds-status" role={error?"alert":"status"}>{error?tr("Archives indisponibles.","Archives unavailable."):tr("Consultation des archives…","Retrieving archives…")}</p>:<div className="gds-content" data-ready="true">
 <section className="gds-total" style={{backgroundImage:"url("+asset("stone-tablet")+")"}}><div className="gds-tablet-copy"><h2>{tr("Expéditions clôturées","Closed expeditions")}</h2><strong data-stat="total">{num.format(s.total)}</strong>{s.total===0?<small>{tr("Votre légende reste à écrire.","Your legend is yet to be written.")}</small>:null}</div></section>
 <dl className="gds-relics">{rows.map(r=><div key={r.id} className={"gds-relic "+r.id}><dt><div className="gds-relic-art"><img src={asset(r.img)} alt=""/></div><span>{r.name}</span></dt><dd data-stat={r.id}>{num.format(r.n)}</dd></div>)}</dl>
 <section className="gds-performance" data-tone={rateTone}><div className="gds-crystal" aria-hidden="true"><div className="gds-gem" data-fill={s.rate??0}><img src={asset("magic-crystal")} alt=""/>{s.rate!==null&&s.rate>0?<img className="gds-gem-lit" src={asset("magic-crystal")} alt="" style={{clipPath:"inset("+(100-(s.rate??0)*100)+"% 0 0 0)"}}/>:null}</div><img className="gds-base" src={asset("crystal-pedestal")} alt=""/></div><div className="gds-rate"><h2>{tr("Taux de victoire","Victory rate")}</h2><strong data-stat="rate">{s.rate===null?"—":pct.format(s.rate)}</strong><p data-stat="ratio">{ratio}</p><small>{tr("Hors abandons et entraînements","Excluding withdrawals and training")}</small></div></section>
 <section className="gds-distribution" style={{backgroundImage:"linear-gradient(#e6c99a44,#e6c99a44),url("+import.meta.env.BASE_URL+"assets/manual/grim-delve/parchment-texture.png)"}}><h2>{tr("Destin des expéditions","Fate of expeditions")}</h2><div className="gds-bar-frame" aria-hidden="true"><div className="gds-bar">{rows.map((r,i)=><span key={r.id} className={r.id} style={{width:s.shares[i]*100+"%"}}/>)}</div></div><div className="gds-legend">{rows.map((r,i)=><div key={r.id} className={r.id}><span>{r.name}</span><b>{s.total?pct.format(s.shares[i]):"—"}</b></div>)}</div></section></div>}
 <footer>{tr("Archives locales · Cet appareil","Local archives · This device")}</footer></article>;
}
