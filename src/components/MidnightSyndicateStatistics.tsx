import {useEffect,useRef,useState} from "react";
import type {Locale} from "../i18n/language.ts";
import type {GameResult,GameStatistics} from "../ports/local-storage.ts";
import {createIndexedDbGameStorage} from "../adapters/indexeddb-game-storage.ts";
import {midnightChronicle} from "../application/midnight-statistics.ts";
import "./MidnightSyndicateStatistics.css";

const art=(category:string,name:string)=>import.meta.env.BASE_URL+"art/"+category+"/midnight-syndicate/"+name+".webp";
// Public originals are optional until the graphics pack is installed.
const originals=import.meta.glob("/public/assets/statistics/midnight-syndicate/*.png",{query:"?url",import:"default"});
const asset=(name:string)=>Object.keys(originals).some(p=>p.endsWith("/"+name+".png"))?import.meta.env.BASE_URL+"assets/statistics/midnight-syndicate/"+name+".png":null;

export default function MidnightSyndicateStatistics({language,statistics,pending,error,onBack,onSettings,embedded=false}:{language:Locale;statistics?:GameStatistics|null;pending?:boolean;error?:boolean;onBack:()=>void;onSettings?:()=>void;embedded?:boolean}){
 const tr=(fr:string,en:string)=>language==="fr"?fr:en;
 const heading=useRef<HTMLHeadingElement>(null);
 const [local,setLocal]=useState<{statistics:GameStatistics|null;results:GameResult[]|null;error:boolean}|null>(null);
 useEffect(()=>{let live=true;void (async()=>{
  try{
   const storage=createIndexedDbGameStorage();
   const [stats,history]=await Promise.allSettled([embedded?storage.readStatistics("loot-the-loop"):Promise.resolve(null),storage.readResultsForGame("loot-the-loop")]);
   if(live)setLocal({statistics:stats.status==="fulfilled"?stats.value??null:null,results:history.status==="fulfilled"?history.value:null,error:stats.status==="rejected"});
  }catch{if(live)setLocal({statistics:null,results:null,error:embedded});}
 })();return()=>{live=false;};},[embedded]);
 useEffect(()=>{heading.current?.focus({preventScroll:true});},[]);
 const loading=embedded?local===null:!!pending;
 const failed=embedded?!!local?.error:!!error;
 const s=midnightChronicle(embedded?local?.statistics??null:statistics??null,local?.results??null);
 const format=(n:number)=>new Intl.NumberFormat(language).format(n);
 const rate=s.rate===null?"—":new Intl.NumberFormat(language,{maximumFractionDigits:1}).format(s.rate*100)+" %";
 const paper=asset("newspaper-paper"),photo=asset("detective-photo");
 const rows=[["total",tr("Affaires traitées","Cases handled"),s.total,"notes"],["won",tr("Affaires résolues","Cases solved"),s.won,"victory"],["lost",tr("Enquêtes compromises","Compromised investigations"),s.lost,"warning"],["abandoned",tr("Dossiers classés","Closed files"),s.abandoned,"loot"]] as const;
 return <article className={"msc-chronicle"+(embedded?" msc-embedded":"")} data-i18n-ignore aria-label={tr("Statistiques de Midnight Syndicate","Midnight Syndicate statistics")}>
 <header className="msc-header"><button type="button" onClick={onBack} aria-label={embedded?tr("Fermer","Close"):tr("Retour à Midnight Syndicate","Back to Midnight Syndicate")}><img src={art("icons","back")} alt=""/></button><img className="msc-logo" src={art("logos","board")} alt="Midnight Syndicate"/>{onSettings?<button type="button" onClick={onSettings} aria-label={tr("Paramètres","Settings")}><img src={art("icons","settings")} alt=""/></button>:<span className="msc-spacer"/>}</header>
 <div className="msc-paper" style={paper?{backgroundImage:"url("+paper+")"}:undefined}>
 <div className="msc-masthead"><span>{tr("ÉDITION SPÉCIALE","SPECIAL EDITION")}</span><h1 id={embedded?undefined:"game-title"} ref={heading} tabIndex={-1}>The Daily Chronicle</h1><small>{tr("Le journal de la grande ville","The newspaper of the great city")}</small></div>
 {loading||failed?<p className="msc-message" role={failed?"alert":"status"}>{failed?tr("Statistiques locales indisponibles.","Local statistics unavailable."):tr("Préparation de l’édition…","Preparing the edition…")}</p>:<div className="msc-edition" data-ready="true" data-edition={s.edition}>
 <section className="msc-lead"><h2>{s[language].title}</h2><div className="msc-story"><img className="msc-photo" src={photo??art("boards","portrait")} alt=""/><div><p>{s[language].brief}</p><span className="msc-stamp">{tr("BILAN OFFICIEL","OFFICIAL REPORT")}</span></div></div></section>
 <section className="msc-results"><h2>{tr("Bilan des enquêtes","Investigation report")}</h2><dl>{rows.map(([key,label,value,icon])=><div key={key} className={"msc-counter "+key}><dt><img src={art("icons",icon)} alt=""/><span>{label}</span></dt><dd data-stat={key}>{format(value)}</dd></div>)}</dl></section>
 <section className="msc-performance"><div className="msc-rate"><h2>{tr("Taux de résolution","Resolution rate")}</h2><div className="msc-rate-line"><strong data-stat="rate">{rate}</strong><div className="msc-bar" aria-hidden="true"><i style={{width:(s.rate??0)*100+"%"}}/></div></div><small>{tr("Hors abandons et entraînements","Excluding withdrawals and training")}</small></div><div className="msc-record"><div><h2>{s.partial?tr("Plus belle prise connue","Best known haul"):tr("Plus belle prise","Best haul")}</h2><strong data-stat="best">{local===null?"…":s.best===null?"—":format(s.best)}</strong><small>{s.best!==null?tr("Cartes collectées lors d’une victoire","Cards collected in a victory"):local===null?tr("Archives en cours de lecture","Reading archives"):s.historyUnavailable?tr("Archives indisponibles","Archives unavailable"):tr("Aucun score enregistré","No recorded score")}</small></div><img className="msc-secondary" src={art("cards","ms-l03-grand-hotel")} alt=""/></div></section>
 </div>}
 <footer>{tr("Statistiques locales · Parties normales uniquement","Local statistics · Normal games only")}</footer>
 </div></article>;
}
