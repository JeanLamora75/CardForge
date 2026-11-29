import {playMidnightSound,playMidnightAction,setMidnightFinished,setMidnightReading} from "../application/midnight-audio.ts";
import { shouldAutoObserve } from "../application/midnight-auto-observe.ts";
import { visibleMidnightNarrative } from "../application/midnight-narratives.ts";
import { visibleMidnightArt } from "../application/midnight-card-art.ts";
import type { Locale } from "../i18n/language.ts";
import "./../midnight-syndicate.css";
import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type MouseEvent as ReactMouseEvent, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { createIndexedDbGameStorage } from "../adapters/indexeddb-game-storage.ts";
import type { PersistentGameSession } from "../application/persistent-game-session.ts";
import { makeMidnightSyndicateSummary } from "../application/game-results.ts";
import { inspectMidnightSyndicate, type MidnightSyndicateState, type MidnightSyndicateAction, type PublicLoopCard } from "../games/loot-the-loop/engine.ts";
import { startMidnightSyndicate, resumeMidnightSyndicate, replayMidnightSyndicate, practiceMidnightSyndicate } from "../games/loot-the-loop/persistence.ts";
import MidnightSyndicateStatistics from "./MidnightSyndicateStatistics.tsx";
import { midnightEnding } from "../application/midnight-ending.ts";
type Session = Pick<PersistentGameSession<MidnightSyndicateState, MidnightSyndicateAction>, 'getState' | 'dispatch' | 'abandon'>;
const setup = () => ({seed:crypto.getRandomValues(new Uint32Array(1))[0]});
const art=(category:string,name:string)=>import.meta.env.BASE_URL+"art/"+category+"/midnight-syndicate/"+name+".webp";
function cardLabel(card:PublicLoopCard,language:Locale="fr") {
  const item=visibleMidnightArt(card);
  return item ? item[language] : language==="en"?"Hidden card":"Carte cachée";
}
function Card({card,language,compact=false,onInspect,onPointerDown,onTransfer,transferLabel}:{card:PublicLoopCard;language:Locale;compact?:boolean;onInspect?:(card:PublicLoopCard)=>void;onPointerDown?:(event:ReactPointerEvent<HTMLElement>)=>void;onTransfer?:()=>void;transferLabel?:string}) {
  const item=visibleMidnightArt(card);
  const Tag=item&&onInspect?"button":"div";
  return <Tag className={"ms-card "+(item?"ms-visible":"ms-hidden")+(compact?" ms-mini":"")+(onPointerDown?" ms-draggable":"")} onPointerDown={onPointerDown} aria-keyshortcuts={onTransfer?"Shift+Enter":undefined} title={transferLabel} onKeyDown={event=>{if(onTransfer&&event.shiftKey&&event.key==="Enter"){event.preventDefault();event.stopPropagation();if(!event.repeat)onTransfer();}}} aria-label={transferLabel?cardLabel(card,language)+" · "+transferLabel:cardLabel(card,language)} data-i18n-ignore {...(item&&onInspect?{type:"button" as const,onClick:()=>onInspect(card)}:{})}>
    <img className="ms-card-frame" src={art("cards",item?"front-"+item.frame:"back")} alt="" draggable={false}/>
    {onTransfer?<span className="ms-transfer-indicator" aria-hidden="true">↕</span>:null}
    {item?<><strong className="ms-card-value">{item.value}</strong><img className="ms-card-art" src={art("cards",item.file)} alt="" draggable={false}/><span className="ms-card-name">{item[language]}</span></>:null}
  </Tag>;
}
function PanelIcon({kind}:{kind:"search"|"warning"|"pin"|"divider"|"frame"}){return <svg className={"ms-panel-icon ms-panel-icon-"+kind} viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{kind==="search"?<><circle cx="13" cy="13" r="9"/><path d="M20 20L29 29" strokeWidth="5"/><path d="M8 13Q8 8 13 8"/></>:kind==="warning"?<><path d="M16 3L30 28H2Z"/><path d="M16 11V19M16 24V24.5"/></>:kind==="pin"?<><path d="M16 30S5 18 5 12a11 11 0 0 1 22 0c0 6-11 18-11 18Z"/><circle cx="16" cy="12" r="4"/></>:kind==="divider"?<path d="M1 16H12L16 12 20 16H31M12 16L16 20 20 16"/>:<path d="M1 10L7 3H25L31 10V22L25 29H7L1 22Z"/>}</svg>;}
function FrameCorners(){return <span className="ms-frame-corners" aria-hidden="true">{["tl","tr","bl","br"].map(position=><svg key={position} className={"ms-frame-corner ms-corner-"+position} viewBox="0 0 24 24" width="24" height="24"><path d="M1 23V10Q1 1 10 1H23M5 20V11Q5 5 11 5H20" fill="none" stroke="#bf9752" strokeWidth="1.5"/><path d="M8 17V12L12 8H17M1 10L10 1" fill="none" stroke="#e3bc76" strokeWidth="1"/><path d="M2 2L7 2L2 7Z" fill="#e3bc76"/></svg>)}</span>;}
export default function MidnightSyndicateBoard({tutorial=false,hintsEnabled=true,onReplayTutorial,language="fr",missionRequest=0,onMissionExit}:{tutorial?:boolean;hintsEnabled?:boolean;onReplayTutorial?:()=>void;language?:Locale;missionRequest?:number;onMissionExit?:()=>void}) {
  const session = useRef<Session|null>(null);
  const lock = useRef(false);
  const [state,setState] = useState<Readonly<MidnightSyndicateState>|null>(null);
  const [busy,setBusy] = useState(true);
  const [blocked,setBlocked] = useState(false);
  const [error,setError] = useState("");
  const [preview,setPreview]=useState<number|null>(null);
  const [routeStep,setRouteStep]=useState(0);
  const [routeReady,setRouteReady]=useState(false);
  const routeAnimation=useRef<number|null>(null);
  const routeGeneration=useRef(0);
  const gesture=useRef<{pointer:number;card:PublicLoopCard;action:MidnightSyndicateAction;x:number;y:number;width:number;height:number;left:number;top:number;active:boolean}|null>(null);
  const [drag,setDrag]=useState<{card:PublicLoopCard;action:MidnightSyndicateAction;x:number;y:number;width:number;height:number;returning?:boolean;valid?:boolean}|null>(null);
  const suppressClick=useRef(false);
  const clickReset=useRef<ReturnType<typeof setTimeout>|null>(null);
  const lastActionAt=useRef(-Infinity);
  const returnTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
  useEffect(()=>()=>{if(returnTimer.current)clearTimeout(returnTimer.current);if(clickReset.current)clearTimeout(clickReset.current);},[]);
  const actionsHeading = useRef<HTMLHeadingElement>(null);
  const mounted = useRef(false);
  const [movement,setMovement]=useState(0);
  const [revealedPositions,setRevealedPositions]=useState<number[]>([]);
  const routeRef=useRef<HTMLElement>(null);
  useLayoutEffect(()=>{if(state&&routeRef.current)routeRef.current.scrollTo({top:0,behavior:"instant"});},[state,movement]);
  const [inspection,setInspection]=useState<"route"|"loot"|"evidence"|"menu"|"stats"|null>(null);
  const [page,setPage]=useState(0);
  const [confirmAbandon,setConfirmAbandon]=useState(false);
  const seenMission=useRef(missionRequest);
  useEffect(()=>{
    if(seenMission.current===missionRequest||busy)return;
    seenMission.current=missionRequest;
    if(state?.outcome==="in-progress"&&!blocked){setConfirmAbandon(false);setInspection("menu");}
    else onMissionExit?.();
  },[missionRequest,busy,state,blocked,onMissionExit]);
  useEffect(()=>{setPage(0);},[inspection]);
  const [detailCard,setDetailCard]=useState<PublicLoopCard|null>(null);
  const cardDialog=useRef<HTMLDialogElement>(null);
  useEffect(()=>{const d=cardDialog.current;if(detailCard&&d&&!d.open)d.showModal();else if(!detailCard&&d?.open)d.close();},[detailCard]);
  function inspectCard(card:PublicLoopCard){if(card.faceUp){playMidnightSound("page");setDetailCard(card);}}
  const dialog=useRef<HTMLDialogElement>(null);
  useEffect(()=>{const d=dialog.current;if(inspection&&d&&!d.open){playMidnightSound(inspection==="menu"?"button":"page");d.showModal();}else if(!inspection&&d?.open)d.close();},[inspection,state]);
  useEffect(()=>{
    let cancelled=false;
    mounted.current=true;
    void (async()=>{
      try {
        const existing=tutorial ? practiceMidnightSyndicate({seed:54}) : await resumeMidnightSyndicate(createIndexedDbGameStorage());
        if(cancelled)return;
        session.current=existing??null;
        setMidnightFinished(!!existing&&existing.getState().outcome!=="in-progress");
        setState(existing?.getState()??null);
        if(tutorial)playMidnightSound("shuffle");

      } catch {
        if(!cancelled){setBlocked(true);setError("Sauvegarde incompatible ou inaccessible. Elle est conservée.");}
      } finally {if(!cancelled)setBusy(false);}
    })();
    return ()=>{cancelled=true;mounted.current=false;};
  },[tutorial]);
  async function run(work:()=>Promise<void>) {
    if(lock.current||busy||blocked)return;
    lock.current=true;setBusy(true);setError("");
    try{await work();}
    catch{if(mounted.current)setError(tutorial?"Action d’entraînement impossible.":"Action non enregistrée. La sauvegarde précédente est conservée. Rechargez si nécessaire.");}
    finally{lock.current=false;if(mounted.current)setBusy(false);}
  }
  function adopt(next:Session) {
    session.current=next;
    if(mounted.current){setMidnightFinished(false);playMidnightSound("shuffle");setState(next.getState());setPreview(null);}
  }
  async function start() {
    await run(async()=>adopt(await startMidnightSyndicate(createIndexedDbGameStorage(),crypto.randomUUID(),setup())));
  }
  async function replay() {
    if(busy||lock.current||blocked)return;
    if(tutorial){playMidnightSound("button");onReplayTutorial?.();return;}
    await run(async()=>{const next=await replayMidnightSyndicate(createIndexedDbGameStorage(),crypto.randomUUID(),setup());adopt(next);});
  }
  async function abandonInquiry(){
    if(tutorial){onMissionExit?.();return;}
    await run(async()=>{const result=await session.current!.abandon();if(!result.accepted){setError("Abandon refusé.");return;}setMidnightFinished(true);setInspection(null);onMissionExit?.();});
  }
  async function apply(command:MidnightSyndicateAction) {
    if(!session.current||lock.current||busy||blocked||performance.now()-lastActionAt.current<300)return;
    const legal=inspectMidnightSyndicate(session.current.getState()).actions;
    if(!legal.some(a=>JSON.stringify(a)===JSON.stringify(command)))return;
    if(command.type!=="look-around"&&shouldAutoObserve(legal))return;
    cancelRoute();
    lastActionAt.current=performance.now();
    await run(async()=>{
      const before=inspectMidnightSyndicate(session.current!.getState());
      const result=await session.current!.dispatch(command);
      if(!mounted.current)return;
      setPreview(null);
      if(!result.accepted){setError("Action refusée : ce coup n’est plus autorisé.");return;}
      const next=session.current!.getState();
      const after=inspectMidnightSyndicate(next);
      setRevealedPositions(command.type==="look-around"?after.deck.slice(0,2).filter((card,i)=>card.faceUp&&!before.deck[i]?.faceUp).map(card=>card.position):[]);
      setState(next);
      playMidnightAction(command,before,after);
      setMovement(n=>n+1);

      actionsHeading.current?.focus({preventScroll:true});
    });
  }
  const view=state?inspectMidnightSyndicate(state):null;
  const evidence=view?.loot.filter(c=>c.faceUp&&c.id.endsWith("-1")&&c.id!=="joker-1")??[];
  const leads=view?.loot.filter(c=>c.faceUp&&!c.id.endsWith("-1"))??[];
  const [compactDialog,setCompactDialog]=useState(false);
  useEffect(()=>{const m=matchMedia("(orientation: landscape) and (max-height: 550px)");const update=()=>setCompactDialog(m.matches);update();m.addEventListener("change",update);return()=>m.removeEventListener("change",update);},[]);
  const pageSize=compactDialog?5:10;
  const items=inspection==="route"?view?.deck??[]:leads;
  const pageCount=Math.max(1,Math.ceil(items.length/pageSize));
  const currentPage=Math.min(page,pageCount-1);
  const summary=state?makeMidnightSyndicateSummary(state):null;
  useEffect(()=>{if(inspection==="stats"){setMidnightReading(true);return()=>setMidnightReading(false);}},[inspection]);
  const tr=(fr:string,en:string)=>language==="en"?en:fr;
  const initialDeadEnd=state?.initialDeadEnd===true;
  const abandoned=state?.outcome==="abandoned";
  const terminal=!!summary||abandoned;
  const ending=summary&&state?midnightEnding(summary.outcome,state.lossCause,language):abandoned?{file:null,title:tr("Enquête classée","Investigation closed"),text:tr("Vous avez choisi de mettre fin à cette enquête.","You chose to close this investigation.")}:null;
  const scene=ending?(summary?.outcome==="win"?"victory":ending.file??"dead-end"):null;
  const destination=preview!==null&&view?.deck.length?preview%view.deck.length:-1;
  const automaticObservation=!!view&&shouldAutoObserve(view.actions);
  const canMark=!automaticObservation&&!busy&&!blocked&&!!view?.actions.some(a=>a.type==="mark-path");
  const routeLength=view?.deck.length??0;
  const destinationCard=destination>=0?view?.deck[destination]:undefined;
  const destinationLabel=destinationCard?cardLabel(destinationCard,language):"";
  const reducedMotion=()=>document.documentElement.dataset.motion==="off"||(document.documentElement.dataset.motion!=="on"&&matchMedia("(prefers-reduced-motion: reduce)").matches);
  function cancelRoute(){
    routeGeneration.current++;
    if(routeAnimation.current!==null){cancelAnimationFrame(routeAnimation.current);routeAnimation.current=null;}
    setPreview(null);setRouteStep(0);setRouteReady(false);
    routeRef.current?.scrollTo({top:0,behavior:"instant"});
  }
  useEffect(()=>{
    if(preview===null||!routeLength)return;
    const route=routeRef.current;if(!route)return;
    const generation=++routeGeneration.current;
    const distance=preview;
    setRouteReady(false);setRouteStep(0);route.scrollTo({top:0,behavior:"instant"});
    const showStep=(step:number)=>{
      const node=route.querySelector<HTMLElement>('[data-route-position="'+(step%routeLength)+'"]');
      if(node){const a=node.getBoundingClientRect(),z=route.getBoundingClientRect();route.scrollTo({top:Math.max(0,route.scrollTop+a.top-z.top-(z.height-a.height)/2),behavior:"instant"});}
      setRouteStep(step);
    };
    if(reducedMotion()){showStep(distance);setRouteReady(true);return;}
    const started=performance.now(),duration=Math.min(1900,Math.max(480,distance*180));
    let previous=0;
    const tick=(now:number)=>{
      if(generation!==routeGeneration.current)return;
      const elapsed=Math.min(1,(now-started)/duration),step=Math.min(distance,Math.floor(elapsed*distance));
      if(step!==previous){previous=step;showStep(step);}
      if(elapsed<1)routeAnimation.current=requestAnimationFrame(tick);
      else{routeAnimation.current=null;setRouteReady(true);}
    };
    routeAnimation.current=requestAnimationFrame(tick);
    return()=>{routeGeneration.current++;if(routeAnimation.current!==null){cancelAnimationFrame(routeAnimation.current);routeAnimation.current=null;}};
  },[preview,routeLength]);
  useEffect(()=>{if(inspection||detailCard||drag)cancelRoute();},[inspection,detailCard,drag]);
  function selectRoute(distance:number){
    if(automaticObservation||busy||blocked||lock.current)return;
    if(preview===distance){cancelRoute();return;}
    playMidnightSound("button");setPreview(distance);
  }
  function routeKey(event:ReactKeyboardEvent<HTMLElement>){
    if(event.key==="Escape"&&preview!==null){event.preventDefault();event.stopPropagation();cancelRoute();}
  }
  useEffect(()=>{
    if(!automaticObservation||!state||busy||blocked||error||inspection||detailCard||drag||seenMission.current!==missionRequest)return;
    const expected=state;
    const delay=reducedMotion()?310:520;
    const timer=setInterval(()=>{
      if(!mounted.current||lock.current||!session.current||JSON.stringify(session.current.getState())!==JSON.stringify(expected))return;
      if(document.querySelector("dialog[open]"))return;
      if(shouldAutoObserve(inspectMidnightSyndicate(expected).actions))void apply({type:"look-around"});
    },delay);
    return()=>clearInterval(timer);
  },[automaticObservation,state,busy,blocked,error,inspection,detailCard,drag,missionRequest]);
  const explorationActions=view?.actions.filter(a=>a.type==="look-around"||a.type==="explore")??[];
  const markLabel=tr("Marquer le chemin (Maj+Entrée)","Mark path (Shift+Enter)");
  const returnLabel=tr("Restituer la note (Maj+Entrée)","Return note (Shift+Enter)");
  const canReturn=(i:number)=>!automaticObservation&&!busy&&!blocked&&!!view?.actions.some(a=>a.type==="return-to-path"&&a.noteIndex===i);
  function beginDrag(event:ReactPointerEvent<HTMLElement>,card:PublicLoopCard,action:MidnightSyndicateAction){
    if(!event.isPrimary||event.button!==0||gesture.current||drag||lock.current||!card.faceUp)return;
    suppressClick.current=false;
    const rect=event.currentTarget.getBoundingClientRect();
    gesture.current={pointer:event.pointerId,card,action,x:event.clientX,y:event.clientY,width:rect.width,height:rect.height,left:rect.left,top:rect.top,active:false};
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function validDrop(action:MidnightSyndicateAction,x:number,y:number){
    const target=document.elementFromPoint(x,y);
    return action.type==="mark-path"?!!target?.closest(".ms-notes .ms-empty"):action.type==="return-to-path"&&!!target?.closest(".ms-exploration");
  }
  function moveDrag(event:ReactPointerEvent<HTMLElement>){
    const current=gesture.current;if(!current||current.pointer!==event.pointerId)return;
    if(!current.active&&Math.hypot(event.clientX-current.x,event.clientY-current.y)<8)return;
    current.active=true;suppressClick.current=true;
    setDrag({card:current.card,action:current.action,width:current.width,height:current.height,x:event.clientX-current.width/2,y:event.clientY-current.height/2,valid:validDrop(current.action,event.clientX,event.clientY)});
  }
  function endDrag(event:ReactPointerEvent<HTMLElement>,cancel=false){
    const current=gesture.current;if(!current||current.pointer!==event.pointerId)return;
    gesture.current=null;
    if(clickReset.current)clearTimeout(clickReset.current);
    clickReset.current=setTimeout(()=>{suppressClick.current=false;},0);
    if(!current.active){setDrag(null);return;}
    if(!cancel&&validDrop(current.action,event.clientX,event.clientY)){setDrag(null);void apply(current.action);}
    else{setDrag({card:current.card,action:current.action,width:current.width,height:current.height,x:current.left,y:current.top,returning:true});returnTimer.current=setTimeout(()=>setDrag(null),180);}
  }
  function preventDragClick(event:ReactMouseEvent<HTMLElement>){
    if(suppressClick.current){suppressClick.current=false;event.preventDefault();event.stopPropagation();}
  }
  return <section className="ms-board ms-immersive" aria-label="Plateau Midnight Syndicate" aria-busy={busy}
    data-phase={terminal?"finished":"live"} data-drag={drag&&!drag.returning?drag.action.type:undefined} data-drop-valid={drag?.valid?"true":undefined} onPointerMove={moveDrag} onPointerUp={endDragEvent=>endDrag(endDragEvent)} onPointerCancel={event=>endDrag(event,true)} onLostPointerCapture={event=>endDrag(event,true)} onClickCapture={preventDragClick} onKeyDown={routeKey}>
    {!terminal?<div className="ms-board-picture ms-modular-background" aria-hidden="true"><img src={art("boards","modular/texture")} alt=""/></div>:null}

    {busy?<span className="ms-status ms-status-accessible" role="status" aria-live="polite">{tr("Chargement ou enregistrement…","Loading or saving…")}</span>:null}
    {error?<p role="alert" className="ms-error">{error}</p>:null}
    {!state&&!tutorial?<button className="primary-action ms-start" disabled={busy||blocked} onClick={()=>void start()}>Commencer une partie</button>:null}
    {view?<>{!summary&&state?.outcome!=="abandoned"?<div className="ms-counters" data-ms-zone="counters" data-i18n-ignore>
      {([[tr("Preuves","Evidence"),evidence.length+"/4","aces","evidence"],[tr("Pistes","Leads"),leads.length,"loot","loot"],[tr("Parcours","Route"),view.deck.length,"route","route"],[tr("Notes","Notes"),view.notes.length+"/3","notes",null]] as const).map(([label,value,icon,target])=>target?<button type="button" key={icon} className="ms-counter ms-counter-link" data-inspection={target} aria-haspopup="dialog" aria-label={label+" "+value} onClick={()=>setInspection(target)}><img src={art("hud","counter-"+icon)} alt=""/><span>{label}<b>{value}</b></span></button>:<div key={icon} className="ms-counter"><img src={art("hud","counter-"+icon)} alt=""/><span>{label}<b>{value}</b></span></div>)}
    </div>:null}
    {terminal&&ending?<div className="ms-ending" data-outcome={state?.outcome} data-scene={scene} data-i18n-ignore>
      <picture className="ms-ending-picture"><source media="(orientation: landscape)" srcSet={art("boards",scene+"-landscape")}/><img className="ms-ending-scene" src={art("boards",scene+"-portrait")} alt=""/></picture>
      <div className="ms-ending-story">{tutorial?<p className="ms-ending-kicker">{tr("ENTRAÎNEMENT TERMINÉ","PRACTICE COMPLETE")}</p>:null}<h2>{initialDeadEnd?tr("Une enquête mal engagée","An investigation off to a bad start"):summary?.outcome==="win"?tr("Le Syndicat démasqué","The Syndicate exposed"):abandoned?ending.title:ending.file?tr("Mission compromise","Mission compromised"):ending.title}</h2>{summary?.outcome==="loss"&&ending.file?<p className="ms-ending-cause">{ending.title}</p>:null}<p>{initialDeadEnd?tr("Le Syndicat a verrouillé toutes les issues avant même que votre enquête ne commence.","The Syndicate blocked every exit before your investigation could begin."):ending.text}</p>{initialDeadEnd?<p className="ms-unranked">{tr("Aucune décision stratégique n’a été possible. Cette enquête ne sera pas comptabilisée dans vos statistiques.","No strategic decision was possible. This investigation will not count in your statistics.")}</p>:null}</div>
      <div className="ms-mission-report"><h3>{tr("Rapport d’enquête","Investigation report")}</h3><div className="ms-report-grid">{([[tr("Preuves","Evidence"),evidence.length+"/4","aces"],[tr("Pistes","Leads"),leads.length,"loot"],[tr("Parcours","Route"),view.deck.length,"route"]] as const).map(([label,value,icon])=><div className="ms-report-metric" key={icon}><img src={art("hud","counter-"+icon)} alt=""/><strong>{value}</strong><span>{label}</span></div>)}</div>{summary?.outcome==="win"?<p>{tr("Score","Score")}: {summary.score}</p>:null}{tutorial?<p>{tr("Entraînement sans statistiques","Practice without statistics")}</p>:null}</div>
      <nav className="ms-ending-actions"><button className="ms-replay" type="button" disabled={busy||blocked} onClick={()=>void replay()}><img className="ms-button-skin" src={art("buttons","primary")} alt=""/><span aria-hidden="true">↻</span><span>{initialDeadEnd?tr("Relancer l’enquête","Restart investigation"):tr("Rejouer","Play again")}</span></button>{!tutorial?<button type="button" onClick={()=>setInspection("stats")}><img className="ms-button-skin" src={art("buttons","secondary")} alt=""/><span aria-hidden="true">▥</span><span>{tr("Statistiques","Statistics")}</span></button>:null}<button type="button" className={tutorial?"ms-return-only":""} onClick={()=>{playMidnightSound("button");onMissionExit?.();}}><img className="ms-button-skin" src={art("buttons","secondary")} alt=""/><span aria-hidden="true">←</span><span>{tr("Retour","Back")}</span></button></nav>
    </div>:state?.outcome!=="abandoned"?<div className="ms-live-layout" data-ms-zone="layout">
      <div className="ms-route-niche"><FrameCorners/><aside ref={routeRef} data-ms-zone="route" data-preview={preview!==null?"true":undefined} className="ms-route" aria-label={tr("Parcours","Route")} tabIndex={0}>
        {view.deck.map(card=><div key={card.position} data-route-position={card.position} className={"ms-route-stop"+(card.position===0?" ms-current":"")+(card.position===destination?" ms-destination":"")+(preview!==null&&card.position>0&&card.position<=Math.min(preview,routeLength-1)?" ms-traversed":"")+(preview!==null&&card.position===routeStep%routeLength?" ms-route-cursor":"")}><img className="ms-route-node" src={art("effects",card.position===0?"route-node-current":card.position===destination?"route-node-destination":"route-node-neutral")} alt=""/><Card card={card} language={language} compact onInspect={inspectCard} onPointerDown={card.position===0&&canMark?event=>beginDrag(event,card,{type:"mark-path"}):undefined} onTransfer={card.position===0&&canMark?()=>void apply({type:"mark-path"}):undefined} transferLabel={card.position===0&&canMark?markLabel:undefined}/><small data-i18n-ignore>{card.position===0?tr("Position actuelle","Current position"):card.position===destination?tr("Destination","Destination"):"#"+(card.position+1)}{preview!==null&&card.position>0&&card.position<=Math.min(preview,routeLength-1)?<span className="ms-route-number">+{card.position}</span>:null}</small></div>)}
      </aside></div>
      <div className="ms-play-niche" data-ms-zone="play"><FrameCorners/>
      <section className="ms-exploration" data-ms-zone="exploration">
        <h3 ref={actionsHeading} tabIndex={-1} data-i18n-ignore><img className="ms-heading-skin" src={art("banners","exploration")} alt=""/><span>{tr("Exploration","Exploration")}</span></h3>
        {preview!==null?<div className="ms-route-preview" data-i18n-ignore data-ready={routeReady} role="status"><div><strong>{tr("Trajet","Route")} +{preview} · {routeStep}/{preview}</strong><span>{tr("Destination","Destination")} : {destinationLabel}</span></div><button type="button" aria-label={tr("Annuler le trajet","Cancel route")} onClick={cancelRoute}>×</button></div>:hintsEnabled&&explorationActions.some(a=>a.type==="explore")?<p className="ms-route-tip" data-i18n-ignore>{tr("Consultez le trajet ou avancez directement.","Preview the route or move directly.")}</p>:null}
        <div className="ms-top ms-decisions" key={movement} data-moved={movement>0}>{view.deck.slice(0,2).map(card=>{
          const item=visibleMidnightArt(card);
          const distance=typeof item?.value==="number"?item.value:null;
          const action=explorationActions.find(a=>a.type==="explore"&&a.distance===distance);
          const kind=item?.frame??"hidden";
          const arrival=action&&distance!==null?view.deck[distance%view.deck.length]:undefined;
          const arrivalArt=arrival?visibleMidnightArt(arrival):undefined;
          const danger=arrivalArt?.frame==="burgundy";
          const extraction=arrivalArt?.frame==="neutral";
          const movable=card.position===0&&canMark;
          const effect=kind==="green"?tr("Revenez ici par exploration.","Return here by exploring."):kind==="burgundy"?tr("Atterrir ici : défaite.","Landing here: defeat."):kind==="neutral"?tr("Arrivez ici avec 4 preuves.","Land here with 4 clues."):kind==="hidden"?tr("À découvrir","Unknown"):tr("Piste","Lead");
          return <article key={card.position} className="ms-decision" data-kind={kind} data-revealed={revealedPositions.includes(card.position)?"true":undefined} data-i18n-ignore>
            <p className="ms-decision-position">{card.position===0?tr("Lieu actuel","Current location"):tr("Piste proposée","Proposed lead")}</p>
            {item?<button type="button" className={"ms-decision-identity ms-visible"+(movable?" ms-draggable":"")} aria-label={item[language]+(movable?" · "+markLabel:"")} aria-keyshortcuts={movable?"Shift+Enter":undefined} title={movable?markLabel:undefined} onClick={()=>inspectCard(card)} onPointerDown={movable?event=>beginDrag(event,card,{type:"mark-path"}):undefined} onKeyDown={event=>{if(movable&&event.shiftKey&&event.key==="Enter"){event.preventDefault();event.stopPropagation();if(!event.repeat)void apply({type:"mark-path"});}}}>
              {movable?<span className="ms-transfer-indicator" aria-hidden="true">↕</span>:null}
              <img className="ms-decision-art" src={art("cards",item.file)} alt="" draggable={false}/>
            </button>:<div className="ms-decision-identity ms-hidden" aria-label={tr("Carte cachée","Hidden card")}><img className="ms-decision-art ms-decision-back" src={art("cards","back")} alt="" draggable={false}/></div>}
            <div className="ms-decision-copy"><strong className="ms-decision-title">{item?item[language]:tr("Lieu inconnu","Unknown location")}</strong><PanelIcon kind="divider"/><p className="ms-narrative">{item?visibleMidnightNarrative(card,language):""}</p></div>
            {action&&distance!==null?<div className="ms-panel-command"><div className="ms-destination-info" data-danger={danger?"true":undefined}><strong><PanelIcon kind="pin"/>{tr("Avancer de ","Advance ")}{distance}{tr(distance===1?" case":" cases",distance===1?" space":" spaces")}</strong><span>{tr("Prochaine destination : ","Next destination: ")}<b className={danger?"ms-danger-name":""}>{danger?<PanelIcon kind="warning"/>:null}{arrivalArt?arrivalArt[language]:tr("inconnue","unknown")}</b></span>{extraction?<small>{tr("4 preuves nécessaires","4 pieces of evidence required")}</small>:null}</div><div className="ms-panel-buttons"><button type="button" className="ms-route-action" data-distance={distance} disabled={automaticObservation||busy||blocked||!!drag} aria-pressed={preview===distance} onClick={()=>selectRoute(distance)}><PanelIcon kind="search"/><span>{tr("Voir le trajet","View route")}</span></button><button type="button" className="ms-decision-action" data-action="explore" data-distance={distance} disabled={automaticObservation||busy||blocked||!!drag} onClick={()=>void apply(action)}><img className="ms-advance-car" src={import.meta.env.BASE_URL+"assets/icons/midnight-syndicate/advance-car.webp"} alt="" draggable={false}/><span>{tr("Avancer +","Advance +")}{distance}</span></button></div></div>:<div className="ms-decision-effect"><strong>{kind==="green"?tr("Preuve repérée","Evidence spotted"):kind==="burgundy"?tr("Danger","Danger"):kind==="neutral"?tr("Exfiltration","Extraction"):null}</strong><span>{effect}</span></div>}
          </article>;
        })}</div>
        {automaticObservation&&!error?<div className="ms-auto-observation" role="status" data-i18n-ignore>{tr("Observation des environs…","Observing surroundings…")}</div>:explorationActions.some(a=>a.type==="look-around")?<div className="ms-actions"><button type="button" data-action="look-around" className="secondary-action" disabled={busy||blocked||!!drag} onClick={()=>void apply({type:"look-around"})}><img className="ms-button-skin" src={art("buttons","primary")} alt=""/>{tr("Observer","Observe")}</button></div>:null}
        {hintsEnabled&&!explorationActions.length?<p className="ms-hint" data-i18n-ignore>{tr("Utilisez les notes pour poursuivre.","Use the notes to continue.")}</p>:null}
      </section>
      <section className="ms-controls" data-ms-zone="notes">
        <h3 data-i18n-ignore><img className="ms-heading-skin" src={art("banners","notes-heading")} alt=""/><span>{tr("Notes d’enquête","Investigation notes")}</span></h3>
        <div className="ms-notes">{Array.from({length:3},(_,i)=>view.notes[i]?<Card key={i} card={view.notes[i]} language={language} onInspect={inspectCard} onPointerDown={canReturn(i)?event=>beginDrag(event,view.notes[i],{type:"return-to-path",noteIndex:i}):undefined} onTransfer={canReturn(i)?()=>void apply({type:"return-to-path",noteIndex:i}):undefined} transferLabel={canReturn(i)?returnLabel:undefined}/>:<div key={i} className="ms-card ms-empty" aria-label={tr("Note libre","Empty note")}><img className="ms-card-frame" src={art("frames","note-slot-empty")} alt=""/></div>)}</div>
      </section>
      </div>
    </div>:null}
    {drag?<div className={"ms-drag-ghost"+(drag.returning?" ms-drag-return":"")} aria-hidden="true" style={{left:drag.x,top:drag.y,width:drag.width,height:drag.height}}><Card card={drag.card} language={language}/></div>:null}
    <dialog ref={dialog} className={"ms-inspect-dialog"+(inspection==="stats"?" msc-dialog":" ms-dossier")} onClose={e=>{if(!e.currentTarget.open)setInspection(null);}} onCancel={e=>{e.preventDefault();e.stopPropagation();setInspection(null);}} aria-label={inspection==="stats"?tr("Statistiques","Statistics"):inspection==="menu"?tr("Menu de l’enquête","Investigation menu"):inspection==="evidence"?tr("Dossier des preuves","Evidence file"):inspection==="loot"?tr("Lieux visités","Visited locations"):tr("Parcours de l’enquête","Investigation route")} data-i18n-ignore>
      {inspection==="stats"?<MidnightSyndicateStatistics language={language} embedded onBack={()=>setInspection(null)}/>:<>
      <header className="ms-dossier-head"><h2>{inspection==="menu"?tr("Votre enquête","Your investigation"):inspection==="evidence"?tr("Dossier des preuves","Evidence file"):inspection==="loot"?tr("Lieux visités","Visited locations"):tr("Parcours de l’enquête","Investigation route")}</h2><button className="ms-dossier-close" type="button" aria-label={tr("Fermer","Close")} onClick={()=>{playMidnightSound("button");setInspection(null);}}>×</button></header>
      {inspection==="menu"?<div className="ms-mission-options">
        <p>{tr("Preuves","Evidence")} {evidence.length}/4 · {tr("Pistes","Leads")} {leads.length} · {tr("Parcours","Route")} {view.deck.length}</p>
        {confirmAbandon?<><p>{tutorial?tr("Quitter cet entraînement sans statistiques ?","Leave this practice without statistics?"):tr("Clôturer définitivement cette enquête ? Elle comptera comme un abandon, pas une défaite.","End this investigation permanently? It counts as abandonment, not defeat.")}</p><button className="ms-danger" disabled={busy} onClick={()=>void abandonInquiry()}>{tr("Confirmer l’abandon","Confirm abandonment")}</button><button onClick={()=>setConfirmAbandon(false)}>{tr("Annuler","Cancel")}</button></>:<><button onClick={()=>{playMidnightSound("button");setInspection(null);}}>{tr("Reprendre l’enquête","Resume investigation")}</button><button disabled={busy} onClick={()=>{setInspection(null);onMissionExit?.();}}>{tutorial?tr("Quitter l’entraînement","Leave practice"):tr("Suspendre l’enquête","Suspend investigation")}</button><button className="ms-danger" disabled={busy||blocked} onClick={()=>setConfirmAbandon(true)}>{tr("Abandonner l’enquête","Abandon investigation")}</button></>}
      </div>:inspection==="evidence"?<><p className="ms-dossier-count">{tr("Preuves recueillies","Evidence collected")} — {evidence.length}/4</p><div className="ms-evidence-grid">{["hearts-1","diamonds-1","clubs-1","spades-1"].map((id,n)=>{const card=evidence.find(c=>c.faceUp&&c.id===id);return <div key={id}>{card?<Card card={card} language={language} onInspect={inspectCard}/>:<div className="ms-card ms-empty"><img className="ms-card-frame" src={art("frames","note-slot-empty")} alt=""/><span className="ms-proof-lock" aria-label={tr("Preuve non recueillie","Evidence not collected")}>?</span></div>}<small>{tr("Preuve","Evidence")} {n+1}</small></div>;})}</div>{!evidence.length?<p className="ms-empty-copy">{tr("Aucune preuve recueillie pour le moment.","No evidence collected yet.")}</p>:null}</>:<>
      <p className="ms-dossier-count">{inspection==="route"?tr("Restantes","Remaining")+" "+view.deck.length+" · "+tr("Visibles","Revealed")+" "+view.deck.filter(c=>c.faceUp).length+" · "+tr("Cachées","Hidden")+" "+view.deck.filter(c=>!c.faceUp).length:tr("Lieux visités","Visited locations")+" — "+leads.length}</p>
      {items.length?<><div className="ms-inspection ms-paged">{items.slice(currentPage*pageSize,(currentPage+1)*pageSize).map((card,n)=><div className={inspection==="route"&&currentPage===0&&n===0?"ms-current-cell":""} key={card.position}><Card card={card} language={language} onInspect={inspectCard}/>{inspection==="route"?<small>{currentPage===0&&n===0?tr("Actuelle","Current"):"#"+(currentPage*pageSize+n+1)}</small>:null}</div>)}</div><nav className="ms-pages"><button disabled={currentPage===0} onClick={()=>{playMidnightSound("page");setPage(currentPage-1);}} aria-label={tr("Page précédente","Previous page")}>‹</button><span>{currentPage+1} / {pageCount}</span><button disabled={currentPage===pageCount-1} onClick={()=>{playMidnightSound("page");setPage(currentPage+1);}} aria-label={tr("Page suivante","Next page")}>›</button></nav></>:<div className="ms-empty-copy"><img src={art("icons","loot")} alt=""/><h3>{tr("Aucune piste recueillie","No leads collected")}</h3><p>{tr("Les lieux retirés du parcours apparaîtront ici.","Locations removed from the route will appear here.")}</p></div>}</>}
      {inspection!=="menu"?<button className="ms-dossier-return" onClick={()=>{playMidnightSound("button");setInspection(null);}}>{tr("Retour à l’enquête","Back to investigation")}</button>:null}</>}
    </dialog>
    <dialog ref={cardDialog} className="ms-card-dialog ms-dossier" onClose={()=>setDetailCard(null)} aria-label={detailCard?cardLabel(detailCard,language):tr("Carte","Card")}><button className="ms-dossier-return" type="button" onClick={()=>setDetailCard(null)} data-i18n-ignore>{tr("Fermer","Close")}</button>{detailCard?<><Card card={detailCard} language={language}/><p className="ms-inspect-narrative" data-i18n-ignore>{visibleMidnightNarrative(detailCard,language)}</p></>:null}</dialog></>:null}
  </section>;
}
