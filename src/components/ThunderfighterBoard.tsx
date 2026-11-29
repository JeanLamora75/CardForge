import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type MouseEvent as ReactMouseEvent } from "react";
import {thunderArt} from "../application/thunderfighter-art.ts";
import { makeDeckWithJokers } from "../core/cards.ts";
import {
  thunderfighterEngine, THUNDERFIGHTER_GAME_ID, THUNDERFIGHTER_RULES_VERSION,
  getThunderfighterResult, getSearchPresentation, getFigurePlacementOptions, getActionShotAnalysis, type ThunderShot,
  type ThunderfighterState, type ThunderfighterAction,
} from "../games/gridcannon/engine.ts";
import { createIndexedDbGameStorage } from "../adapters/indexeddb-game-storage.ts";
import { startPersistentGame, type PersistentGameSession } from "../application/persistent-game-session.ts";
import { resumeRegisteredGame } from "../application/registered-save-migrations.ts";
import { storageRecoveryMessage } from "../application/storage-recovery-messages.ts";
import { createTutorialSession } from "../application/learning.ts";
import { replayFinishedGame } from "../application/game-results.ts";
import ThunderfighterEnding from "./ThunderfighterEnding.tsx";
import {playThunderSound,playThunderCues,thunderActionCues,finishThunderMission,setThunderFinished,resetThunderEffects} from "../application/thunderfighter-audio.ts";
import type {Locale} from "../i18n/language.ts";
import {thunderCardView,thunderCardLabel} from "../application/thunderfighter-card-view.ts";
import {ThunderTacticalCard,ThunderCardDetail,ThunderCardFace} from "./ThunderfighterCard.tsx";
import {contextualThunderTarget,contextualThunderActions,specialThunderActions,isThunderActionLegal,type BoardTarget,type SpecialSelection} from "../application/thunderfighter-targets.ts";

type Session = Pick<PersistentGameSession<ThunderfighterState, ThunderfighterAction>, "getState" | "getLegalActions" | "dispatch" | "canUndo" | "undo" | "abandon">;
const inventory = new Map(makeDeckWithJokers().map(card => [card.id, card]));
const equipmentSlots = ["spades-1","diamonds-1","hearts-1","clubs-1","joker-1","joker-2"] as const;
const options = { gameId: THUNDERFIGHTER_GAME_ID, rulesVersion: THUNDERFIGHTER_RULES_VERSION, formatVersion: 1 };
function valueOf(id: string): number {
  const card = inventory.get(id);
  return card && "rank" in card ? card.rank : 10;
}
function labelOf(id: string): string { return thunderCardLabel(id); }
function actionLabel(action: ThunderfighterAction): string {
  switch (action.type) {
    case "place-figure": return `Positionner en secteur ${action.slot + 1}`;
    case "skip-replacement": return "Conserver la grille initiale";
    case "start-replacement": return `Remplacer la pile ${action.cell + 1}`;
    case "draw-replacement": return "Piocher le remplacement";
    case "draw-card": return "Piocher une carte";
    case "place-number": return `Poser sur la pile ${action.cell + 1}`;
    case "extract": return `Extraction avec ${labelOf(action.cardId)} : pile ${action.cell + 1}`;
    case "reassign": return `Réaffectation avec ${labelOf(action.cardId)} : pile ${action.from + 1} → ${action.to + 1}`;
    case "draw-search": return "Révéler la prochaine carte de recherche";
    case "assign-armor": return `Attribuer l'armure à ${labelOf(action.figureId)}`;
  }
}
function resistance(state: ThunderfighterState, id: string): number {
  return valueOf(id) + (state.armorCards ?? []).filter(a => a.figureId === id)
    .reduce((sum, armor) => sum + valueOf(armor.cardId), 0);
}
export function previewThunderfighterAction(state: ThunderfighterState, action: ThunderfighterAction) {
  if(!isThunderActionLegal(thunderfighterEngine.getLegalActions(state),action))return {accepted:false as const,message:"Action non autorisée."};
  if(action.type==="draw-search"||action.type==="draw-card"||action.type==="draw-replacement")return {accepted:true as const,message:actionLabel(action),resultingShots:[],resultingOutcome:state.outcome,changingCards:true};
  const snapshot = structuredClone(state);
  const next = thunderfighterEngine.transition(snapshot, action);
  if (!next.accepted) return { accepted: false as const, message: "Action non autorisée." };
  const before = getThunderfighterResult(state);
  const after = getThunderfighterResult(next.state);
  const shots = (next.state.defeatedFigures ?? []).filter(id => !(state.defeatedFigures ?? []).includes(id));
  const armor = action.type === "assign-armor" ? `Armure : ${labelOf(action.figureId)}, résistance ${resistance(state, action.figureId)} → ${resistance(next.state, action.figureId)}.` : "";
  const removal = action.type === "extract" ? `Pile ${action.cell + 1} retirée et placée sous la pioche (${state.grid[action.cell].length} carte(s)).` : "";
  const relocated = action.type === "reassign" ? `Carte supérieure déplacée de ${action.from + 1} vers ${action.to + 1}.` : "";
  const replacement = action.type === "start-replacement" ? "La carte supérieure sera mise sous la pioche ; ce choix est définitif." : "";
  const hasDouble = shots.length > 1;
  const outcome = after.outcome === "win" ? `Victoire, score officiel : ${after.officialScore}.` :
    after.outcome === "loss" ? `Défaite : ${after.reason === "armor" ? "armure excessive" : "impasse"}.` : "";
  return {
    accepted: true as const,
    message: [actionLabel(action), replacement, removal, relocated, armor,
      shots.length ? `${hasDouble ? "Double tir" : "Tir"} : ${shots.map(labelOf).join(" et ")} neutralisé(s).` : "",
      outcome, before.defeatedCount!==after.defeatedCount?`Adversaires neutralisés : ${before.defeatedCount} → ${after.defeatedCount}.`:""]
      .filter(Boolean).join(" "),
    resultingShots: shots, resultingOutcome: after.outcome,
    changingCards: after.physicalCardCount === 54,
  };
}
export default function ThunderfighterBoard({ tutorial = false, hintsEnabled = true, onReplayTutorial, onExitTutorial, missionRequest=0, onMissionExit, language="fr" }: { tutorial?: boolean; hintsEnabled?: boolean; onReplayTutorial?: () => void; onExitTutorial?:()=>void; missionRequest?:number; onMissionExit?:()=>void; language?:Locale }) {
  const session = useRef<Session | null>(null);
  const [state, setState] = useState<ThunderfighterState | null>(null);
  const [legal, setLegal] = useState<readonly ThunderfighterAction[]>([]);
  const [selection, setSelection] = useState<ThunderfighterAction | null>(null);
  const [aim,setAim]=useState<BoardTarget|null>(null);
  const [busy, setBusy] = useState(true);
  const [undoNotice,setUndoNotice]=useState(false);
  const [autoBlocked,setAutoBlocked]=useState<string|null>(null);
  const [transfer,setTransfer]=useState<({kind:"officer";id:string;slot:number;before:ThunderfighterState}|{kind:"singularity";id:string;from:number;to:number;before:ThunderfighterState})|null>(null);
  const mounted=useRef(true);
  const transferTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
  useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;if(transferTimer.current!==null)clearTimeout(transferTimer.current);};},[]);
  const missionDialog=useRef<HTMLDialogElement>(null);
  const seenMissionRequest=useRef(missionRequest);
  const [missionConfirm,setMissionConfirm]=useState(false);
  const [missionOpen,setMissionOpen]=useState(false);
  const [missionError,setMissionError]=useState("");
  useEffect(()=>{
    if(seenMissionRequest.current===missionRequest)return;
    // Keep requests pending until the board has loaded; do not consume a request
    // before its dialog exists. A write in progress does not prevent opening it.
    if(!state&&busy)return;
    if(!state||state.outcome!=="in-progress"){seenMissionRequest.current=missionRequest;onMissionExit?.();return;}
    const dialog=missionDialog.current;
    if(!dialog||!dialog.isConnected)return;
    if(!dialog.open){
      setMissionConfirm(false);setMissionError("");setAim(null);
      dialog.showModal();setMissionOpen(true);
    }
    seenMissionRequest.current=missionRequest;
  },[missionRequest,busy,state,onMissionExit]);
  async function abandonMission(){
    if(busy||committing.current||!session.current)return;
    committing.current=true;setBusy(true);setMissionError("");
    try{
      const next=await session.current.abandon();
      if(!next.accepted)throw new Error("Mission not active");
      missionDialog.current?.close();setSelection(null);setSpecial(null);setTargetChoice(null);setAim(null);setEffect(null);setUndoNotice(false);setState(next.state);setLegal([]);finishThunderMission("abandoned");
    }catch{setMissionError(language==="en"?"Withdrawal could not be saved. Your mission remains active.":"Impossible d’enregistrer le repli. Votre mission reste active.");}
    finally{committing.current=false;setBusy(false);}
  }
  const [effect,setEffect]=useState<{kind:string;serial:number;shots:ThunderShot[];action:ThunderfighterAction["type"]}|null>(null);
  useEffect(()=>{if(!effect)return;const timer=setTimeout(()=>setEffect(null),700);return()=>clearTimeout(timer);},[effect]);
  const effectSerial=useRef(0);
  useEffect(()=>()=>resetThunderEffects(),[]);
  const committing=useRef(false);
  const actionTrigger=useRef<HTMLElement|null>(null);
  const confirmButton=useRef<HTMLButtonElement>(null);
  const [targetChoice,setTargetChoice]=useState<BoardTarget|null>(null);
  const [special,setSpecial]=useState<SpecialSelection|null>(null);
  const searchDialog=useRef<HTMLDialogElement>(null);
  const drag=useRef<{id:string;pointer:number;x:number;y:number;active:boolean;context:SpecialSelection|null;origin:HTMLElement;capture:HTMLElement}|null>(null);
  const [ghost,setGhost]=useState<{id:string;x:number;y:number;returning?:boolean}|null>(null);
  const suppressClick=useRef(false);
  const returnTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
  useEffect(()=>()=>{if(returnTimer.current!==null)clearTimeout(returnTimer.current);},[]);
  const specialTrigger=useRef<HTMLButtonElement|null>(null);
  const en=language==="en";
  useEffect(()=>{if(selection)confirmButton.current?.focus();},[selection]);
  function cancelSelection(){playThunderSound("undo","sounds",.65);setAim(null);setSelection(null);setTargetChoice(null);setSpecial(null);const trigger=special?specialTrigger.current:actionTrigger.current;requestAnimationFrame(()=>trigger?.isConnected&&trigger.focus());}
  const [inspected,setInspected]=useState<string|null>(null);
  const inspectTrigger=useRef<HTMLElement|null>(null);
  function closeInspect(){playThunderSound("activation","sounds",.35);setInspected(null);requestAnimationFrame(()=>inspectTrigger.current?.focus());}
  const [notice, setNotice] = useState("Chargement de Thunderfighter…");
  useEffect(()=>{if(!/^(Coup enregistré|Coup d’entraînement) :/.test(notice))return;const timer=setTimeout(()=>setNotice(current=>current===notice?"":current),1800);return()=>clearTimeout(timer);},[notice]);
  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        if (tutorial) {
          const practice = createTutorialSession(thunderfighterEngine, { seed: 3201 });
          if (cancelled) return;
          session.current = practice;setThunderFinished(false);playThunderSound("activation");
          setState(practice.getState());
          setLegal(practice.getLegalActions());
          setNotice("Mission guidée · vos coups ne sont pas sauvegardés.");
          return;
        }
        const restored = await resumeRegisteredGame(thunderfighterEngine, createIndexedDbGameStorage(), options);
        if (cancelled) return;
        session.current = restored ?? null;setThunderFinished(!!restored&&restored.getState().outcome!=="in-progress");if(restored&&restored.getState().outcome==="in-progress")playThunderSound("activation","sounds",.55);
        setState(restored?.getState() ?? null);
        setLegal(restored?.getLegalActions() ?? []);
        setNotice(restored ? "" : "Commencez une partie.");
      } catch (error) {
        if (!cancelled) setNotice(storageRecoveryMessage(error, "read"));
      } finally { if (!cancelled) setBusy(false); }
    })();
    return () => { cancelled = true; };
  }, [tutorial]);
  async function start() {
    if (busy || session.current) return;
    setBusy(true);
    try {
      const created = await startPersistentGame(thunderfighterEngine, createIndexedDbGameStorage(),
        { ...options, sessionId: crypto.randomUUID() }, { seed: Math.floor(Math.random() * 0x100000000) });
      session.current = created;setThunderFinished(false);playThunderSound("activation");
      setState(created.getState());
      setLegal(created.getLegalActions());
      setNotice("");
    } catch (error) { setNotice(storageRecoveryMessage(error, "start")); }
    finally { setBusy(false); }
  }
  async function replay() {
    if (busy || !state || state.outcome === "in-progress") return;
    if (tutorial) { onReplayTutorial?.(); return; }
    setBusy(true);
    try {
      const restored = await replayFinishedGame(
        thunderfighterEngine, createIndexedDbGameStorage(), options,
        { seed: Math.floor(Math.random() * 0x100000000) }, crypto.randomUUID(),
      );
      session.current = restored;setThunderFinished(false);playThunderSound("activation");
      setState(restored.getState());
      setLegal(restored.getLegalActions());
      setSelection(null);setSpecial(null);setTargetChoice(null);
      setNotice("");
    } catch {
      setNotice("Impossible de rejouer : la sauvegarde a peut-être changé. Aucune partie active n'a été abandonnée.");
    } finally { setBusy(false); }
  }
  async function cancelOrder(){
    if(busy||committing.current)return;
    if(selection||special||targetChoice){cancelSelection();return;}
    if(!session.current?.canUndo())return;
    committing.current=true;setBusy(true);
    try {
      const restored=await session.current.undo();
      if(restored.accepted){
        resetThunderEffects();playThunderSound("undo");setState(restored.state);setLegal(session.current.getLegalActions());setEffect({kind:"undo",action:"place-number",serial:++effectSerial.current,shots:[]});
        setAutoBlocked(restored.state.pendingFigures[0]??null);setUndoNotice(true);setNotice(en?"Tactical formation restored.":"Dispositif tactique restauré.");
      }
    }catch(error){setNotice(storageRecoveryMessage(error,"write"));}
    finally{committing.current=false;setBusy(false);}
  }
  function directAction(action: ThunderfighterAction) {
    return action.type==="draw-card" || action.type==="skip-replacement" || action.type==="draw-replacement" || action.type==="draw-search" || action.type==="place-figure" || action.type==="place-number";
  }
  function choose(action: ThunderfighterAction) {
    setAim(null);
    if (busy || committing.current || !isThunderActionLegal(legal,action)) return;
    if(!targetChoice)actionTrigger.current=document.activeElement as HTMLElement;
    if(directAction(action)){void confirm(action);return;}
    setTargetChoice(null);
    setSelection(action);
  }
  async function confirm(action:ThunderfighterAction|null=selection,automatic=false) {
    if (busy || committing.current || !action || !session.current || !state) return;
    if (!isThunderActionLegal(session.current.getLegalActions(),action)) {
      setLegal(session.current.getLegalActions());setSpecial(null);setTargetChoice(null);setSelection(null);
      setNotice("Cette action n'est plus autorisée.");playThunderSound("alert","sounds",.55);
      return;
    }
    setAim(null);committing.current=true;
    setBusy(true);
    try {
      let result = await session.current.dispatch(action);
      let autoDraw=false;
      if(result.accepted){setUndoNotice(false);setAutoBlocked(null);}
      // Draw only when preparation has just ended and no tactical alternative exists.
      if(result.accepted && !automatic && (action.type==="skip-replacement" || action.type==="draw-replacement" || state.phase==="replacement-figures") && result.state.phase==="playing") {
        const nextActions=session.current.getLegalActions();
        if(nextActions.length===1 && nextActions[0].type==="draw-card") {
          setState(result.state);setLegal(nextActions);
          const drawn=await session.current.dispatch(nextActions[0]);
          if(drawn.accepted){result=drawn;autoDraw=true;}
        }
      }
      if (!result.accepted){setNotice("Action refusée : " + result.reason);playThunderSound("alert","sounds",.55);}
      else {
        const movingCard=action.type==="reassign"?state.grid[action.from]?.at(-1):undefined;
        const transferPlan=action.type==="reassign"&&movingCard?{kind:"singularity" as const,id:movingCard,from:action.from,to:action.to,before:state}:automatic&&action.type==="place-figure"&&state.pendingFigures[0]?{kind:"officer" as const,id:state.pendingFigures[0],slot:action.slot,before:state}:null;
        if(transferPlan){
          setEffect(null);setSelection(null);setAim(null);
          const transferSound=transferPlan.kind==="singularity"?"singularity":"deploy";
          const motion=document.documentElement.dataset.motion;
          if(motion!=="off"&&(motion==="on"||!window.matchMedia("(prefers-reduced-motion: reduce)").matches)){
            setTransfer(transferPlan);
            playThunderSound(transferSound);
            await new Promise<void>(resolve=>{transferTimer.current=setTimeout(()=>{transferTimer.current=null;resolve();},650);});
            if(!mounted.current)return;
            setTransfer(null);
          }else playThunderSound(transferSound);
        }
        const nextResult = getThunderfighterResult(result.state);
        const shots = (result.state.defeatedFigures??[]).filter(id=>!(state.defeatedFigures??[]).includes(id));
        setState(result.state);
        setLegal(session.current.getLegalActions());
        const analysis=getActionShotAnalysis(state,action);
        const effectKind=analysis.length?"shot":action.type==="assign-armor"?"armor":action.type==="extract"||action.type==="reassign"?"special":autoDraw||action.type.startsWith("draw-")?"radar":"place";
        setEffect({kind:effectKind,action:action.type,serial:++effectSerial.current,shots:analysis});
        const cues=thunderActionCues(action,state,result.state,analysis);
        if(autoDraw)cues.push({key:"radar",delay:100,factor:.7});
        const remainingCues=transferPlan?cues.filter(c=>c.key!==(transferPlan.kind==="singularity"?"singularity":"deploy")):cues;
        if(nextResult.outcome==="win"||nextResult.outcome==="loss"){finishThunderMission(nextResult.outcome,remainingCues);}else playThunderCues(remainingCues);
        setNotice(nextResult.outcome === "win" ? `Victoire ! Score : ${nextResult.officialScore}.` :
          nextResult.outcome === "loss" ? `Défaite : ${nextResult.reason === "armor" ? "armure excessive" : "impasse"}.` :
          shots.length ? `${shots.length > 1 ? "Double tir" : "Tir"} : ${shots.map(labelOf).join(" et ")}.` :
          `${tutorial ? "Coup d’entraînement" : "Coup enregistré"} : ${actionLabel(action)}.`);
      }
      setSelection(null);setSpecial(null);setTargetChoice(null);
    } catch (error) { setNotice(storageRecoveryMessage(error, "write")); }
    finally { committing.current=false;setBusy(false); }
  }
  useEffect(()=>{
    if(!state||busy||committing.current||transfer||selection||special||targetChoice||inspected||missionDialog.current?.open||state.outcome!=="in-progress")return;
    const id=state.pendingFigures[0];
    if(!id||id===autoBlocked||legal.length!==1||legal[0].type!=="place-figure")return;
    const action=legal[0];
    const timer=setInterval(()=>{
      if(!committing.current&&!document.querySelector("dialog[open]")&&session.current?.getState().pendingFigures[0]===id){clearInterval(timer);void confirm(action,true);}
    },180);
    return()=>clearInterval(timer);
  },[state,legal,busy,transfer,selection,special,targetChoice,inspected,autoBlocked,missionOpen]);
  const preview = state && selection ? previewThunderfighterAction(state, selection) : null;
  const figures = state?.figureSlots ?? [];
  const selectedTarget=selection?contextualThunderTarget(selection,figures,special):targetChoice;
  const fallbackActions=special?[]:legal.filter(action=>!contextualThunderTarget(action,figures,null)&&action.type!=="extract"&&action.type!=="reassign");
  const ambiguousActions=targetChoice?contextualThunderActions(legal,figures,special,targetChoice.kind,targetChoice.index):[];
  const activeSpecial=special?specialThunderActions(legal,special.cardId):[];
  const choosingSource=!!special&&special.from===undefined&&activeSpecial.some(a=>a.type==="reassign");
  function selectTarget(kind:BoardTarget["kind"],index:number,context:SpecialSelection|null,trigger:HTMLElement){
    if(busy||committing.current)return false;
    const actions=contextualThunderActions(legal,figures,context,kind,index);
    if(!actions.length)return false;
    if(actions.some(a=>state&&getActionShotAnalysis(state,a).length))playThunderSound("lock","sounds",.5);
    setSpecial(context);actionTrigger.current=trigger;
    if(context&&context.from===undefined&&actions.some(a=>a.type==="reassign")){
      setSelection(null);setTargetChoice(null);setSpecial({...context,from:index});return true;
    }
    if(actions.length===1){if(directAction(actions[0])){void confirm(actions[0]);}else{setSelection(actions[0]);setTargetChoice(null);}}
    else{setSelection(null);setTargetChoice({kind,index});}
    return true;
  }
  function renderTarget(kind:BoardTarget["kind"],index:number){
    const actions=contextualThunderActions(legal,figures,special,kind,index);
    if(!actions.length)return null;
    const selected=selectedTarget?.kind===kind&&selectedTarget.index===index;
    const label=(en?(kind==="pile"?(choosingSource?"Select source pile ":"Select pile "):"Select sector "):(kind==="pile"?(choosingSource?"Sélectionner la pile source ":"Sélectionner la pile "):"Sélectionner le secteur "))+(index+1);
    return <button type="button" data-i18n-ignore className="tf-target" data-target-kind={kind} data-target-index={index} aria-label={label} aria-pressed={selected} disabled={busy} onPointerEnter={event=>{if(event.pointerType==="mouse"&&!drag.current)setAim({kind,index});}} onPointerLeave={()=>{if(!drag.current)setAim(null);}} onFocus={()=>setAim({kind,index})} onBlur={()=>setAim(null)} onClick={event=>{setAim(null);selectTarget(kind,index,special,event.currentTarget);}}><span aria-hidden="true">{selected?"✓":actions.every(a=>a.type==="assign-armor")?"⬡":"⌖"}</span></button>;
  }
  function startDrag(event:ReactPointerEvent<HTMLElement>,id:string,context:SpecialSelection|null){
    if(busy||committing.current||!event.isPrimary||event.button!==0||drag.current)return;
    if(!(event.target as Element).closest(".tf-tactical"))return;
    if(!legal.some(a=>contextualThunderTarget(a,figures,context)))return;
    if(returnTimer.current!==null)clearTimeout(returnTimer.current);
    setGhost(null);suppressClick.current=false;
    const capture=(event.target as Element).closest<HTMLElement>(".tf-tactical");
    if(!capture)return;
    drag.current={id,pointer:event.pointerId,x:event.clientX,y:event.clientY,active:false,context,origin:event.currentTarget,capture};
    capture.setPointerCapture(event.pointerId);
  }
  function moveDrag(event:ReactPointerEvent<HTMLElement>){
    const g=drag.current;if(!g||g.pointer!==event.pointerId)return;
    if(!g.active&&Math.hypot(event.clientX-g.x,event.clientY-g.y)<7)return;
    if(!g.active){g.active=true;setSpecial(g.context);setSelection(null);setTargetChoice(null);if(g.context)specialTrigger.current=g.origin.querySelector("button.tf-special-use");}
    event.preventDefault();setGhost({id:g.id,x:event.clientX,y:event.clientY});
    const hovered=document.elementFromPoint(event.clientX,event.clientY)?.closest<HTMLElement>("[data-tf-kind][data-tf-index]");
    const kind=hovered?.dataset.tfKind,index=Number(hovered?.dataset.tfIndex);
    setAim(old=>hovered&&(kind==="pile"||kind==="sector")&&Number.isInteger(index)?old?.kind===kind&&old.index===index?old:{kind,index}:null);
  }
  function finishDrag(event:ReactPointerEvent<HTMLElement>,cancel=false){
    const g=drag.current;if(!g||g.pointer!==event.pointerId)return;
    drag.current=null;setAim(null);
    if(g.capture.hasPointerCapture(event.pointerId))g.capture.releasePointerCapture(event.pointerId);
    if(!g.active)return;
    suppressClick.current=true;
    const cell=cancel?null:document.elementFromPoint(event.clientX,event.clientY)?.closest<HTMLElement>("[data-tf-kind][data-tf-index]");
    const kind=cell?.dataset.tfKind,index=Number(cell?.dataset.tfIndex);
    if(cell&&(kind==="pile"||kind==="sector")&&selectTarget(kind,index,g.context,g.origin.querySelector("button.tf-tactical")??g.origin)){setGhost(null);}
    else{if(!cancel)playThunderSound("alert","sounds",.45);setSpecial(null);setSelection(null);setTargetChoice(null);const rect=g.origin.querySelector("button.tf-tactical")?.getBoundingClientRect()??g.origin.getBoundingClientRect();setGhost({id:g.id,x:rect.left+rect.width/2,y:rect.top+rect.height/2,returning:true});returnTimer.current=setTimeout(()=>setGhost(null),190);}
  }
  function dragHandlers(id:string,context:SpecialSelection|null){return {onPointerDown:(e:ReactPointerEvent<HTMLElement>)=>startDrag(e,id,context),onPointerMove:moveDrag,onPointerUp:(e:ReactPointerEvent<HTMLElement>)=>finishDrag(e),onPointerCancel:(e:ReactPointerEvent<HTMLElement>)=>finishDrag(e,true),onLostPointerCapture:(e:ReactPointerEvent<HTMLElement>)=>{if(drag.current?.capture===e.target)finishDrag(e,true);},onClickCapture:(e:ReactMouseEvent<HTMLElement>)=>{if(suppressClick.current&&e.detail!==0){suppressClick.current=false;e.preventDefault();e.stopPropagation();}}};}
  const previewId=selection?.type==="place-number"||selection?.type==="assign-armor"?state?.pendingNumeric:selection?.type==="place-figure"?state?.pendingFigures[0]:selection?.type==="reassign"?state?.grid[selection.from]?.at(-1):null;
  function renderPreview(kind:BoardTarget["kind"],index:number){if(!state||!previewId||selectedTarget?.kind!==kind||selectedTarget.index!==index||selection?.type==="assign-armor")return null;const view=thunderCardView(state,previewId,language);return view?<span className="tf-drop-preview" data-preview-id={view.id} data-suit={view.suit??"joker"} aria-hidden="true"><ThunderCardFace card={view}/></span>:null;}
  function targetState(kind:BoardTarget["kind"],index:number){if(kind==="pile"&&special?.from===index)return "source";return selectedTarget?.kind===kind&&selectedTarget.index===index?"selected":contextualThunderActions(legal,figures,special,kind,index).length?"legal":undefined;}
  const armorRequired=legal.length>0&&legal.every(a=>a.type==="assign-armor");
  const blockedReinforcement=!!state?.pendingNumeric&&!legal.some(a=>a.type==="place-number");
  const recoveryAvailable=blockedReinforcement&&legal.some(a=>a.type==="extract"||a.type==="reassign");
  const initialDeployment=state?.phase==="initial-figures";
  const replacementOffer=state?.phase==="replacement-offer";
  const deployed=figures.filter(Boolean).length;
  const instruction=recoveryAvailable?(en?"No compatible position. Use tactical equipment.":"Aucune position compatible. Utilisez un équipement tactique."):armorRequired?(en?"Armor required · select the indicated enemy.":"Armure obligatoire · sélectionnez l’adversaire indiqué."):state?.pendingFigures.length?(en?"Deploy in a highlighted sector.":"Déployez le contact dans un secteur signalé."):en?"Drag or select a highlighted destination.":"Glissez ou sélectionnez une destination.";
  const aimActions=aim&&!busy&&!targetChoice?contextualThunderActions(legal,figures,special,aim.kind,aim.index):[];
  const aimAction=aimActions.length===1&&!choosingSource?aimActions[0]:null;
  const projectedAction=selection??aimAction;
  const shotPreview=!transfer&&state&&projectedAction&&(!tutorial||hintsEnabled)?getActionShotAnalysis(state,projectedAction):[];
  const aiming=shotPreview.length>0;
  const shotSummary=shotPreview.map(shot=>`${thunderCardLabel(shot.figureId,language)} : ${shot.power}/${shot.resistance} — ${shot.success?(en?"target vulnerable":"cible vulnérable"):(en?"insufficient firepower":"puissance insuffisante")}`).join(" · ");
  const transmissionTone=aiming?(shotPreview.every(s=>s.success)?"success":"alert"):special?"special":recoveryAvailable||armorRequired?"alert":effect?.kind==="shot"?"success":"normal";
  const canUndo=!!session.current?.canUndo();
  const undoReady=canUndo&&!selection&&!special&&!targetChoice;
  const transmissionTitle=transfer?(transfer.kind==="singularity"?(en?"GRAVITATIONAL TRANSFER":"TRANSFERT GRAVITATIONNEL"):(en?"ENERGY TRANSFER":"TRANSFERT ÉNERGÉTIQUE")):aiming?(en?"FIRING SOLUTION":"SOLUTION DE TIR"):undoNotice&&!selection&&!special&&!targetChoice?(en?"COUNTER-ORDER RECEIVED":"CONTRE-ORDRE REÇU"):special?(special.cardId.startsWith("joker-")?(en?"SINGULARITY ENGAGED":"SINGULARITÉ ENGAGÉE"):(en?"TACTICAL EXTRACTION":"EXTRACTION TACTIQUE")):recoveryAvailable?(en?"TACTICAL GRID BLOCKED":"DISPOSITIF SATURÉ"):armorRequired?(en?"ENEMY ARMOR":"ARMURE ADVERSE"):special?(en?"EQUIPMENT ENGAGED":"ÉQUIPEMENT ACTIVÉ"):state?.pendingFigures.length?(en?"HOSTILE CONTACT":"CONTACT HOSTILE"):state?.pendingNumeric?(en?"INCOMING REINFORCEMENT":"RENFORT EN APPROCHE"):replacementOffer?(en?"TACTICAL PREPARATION":"PRÉPARATION TACTIQUE"):state?.phase==="searching"?(en?"RADAR SEARCH":"RECHERCHE RADAR"):effect?.kind==="shot"?(en?"TARGET NEUTRALIZED":"CIBLE NEUTRALISÉE"):(en?"COMMAND READY":"COMMANDEMENT PRÊT");
  const maneuver=special?(choosingSource?(en?"Select a highlighted source pile.":"Sélectionnez une pile source signalée."):special.from!==undefined?(en?"Select a highlighted destination.":"Sélectionnez une destination signalée."):(en?"Select a pile to extract.":"Sélectionnez la pile à extraire.")):null;
  const transmissionInstruction=transfer?(transfer.kind==="singularity"?(en?"Fighter in transit.":"Chasseur en cours de transfert."):(en?"Automatic deployment in progress.":"Déploiement automatique en cours.")):aiming?shotSummary:selection?(preview?.message??(en?"Review and authorize the maneuver.":"Vérifiez et autorisez la manœuvre.")):maneuver??(state?.pendingFigures.length||state?.pendingNumeric?(tutorial&&!hintsEnabled&&!armorRequired&&!recoveryAvailable?(en?"Awaiting your orders.":"En attente de vos ordres."):instruction):replacementOffer?(en?"Replace a fighter or engage combat.":"Remplacez un chasseur ou engagez le combat."):state?.phase==="replacement-draw"?(en?"Reveal the replacement fighter.":"Révélez le chasseur de remplacement."):state?.phase==="searching"?(en?"Reveal a card to locate hostile contacts.":"Révélez une carte pour localiser les contacts hostiles."):(en?"Reveal the next card or use available equipment.":"Révélez la prochaine carte ou activez un équipement disponible."));
  const narrative=undoNotice?(en?"Tactical formation restored. Awaiting orders.":"Dispositif restauré. En attente de nouvelles instructions."):undoReady?(en?"Order reversible until the next contact.":"Ordre annulable avant le prochain contact."):effect?.kind==="shot"?(en?"Command confirms hostile contact neutralized.":"Le commandement confirme la neutralisation du contact hostile."):effect?.kind==="armor"?(en?"Enemy defenses reinforced.":"Les défenses adverses se renforcent."):effect?.action==="extract"?(en?"Extraction complete. Flight sector cleared.":"Extraction terminée. Secteur de vol dégagé."):effect?.action==="reassign"?(en?"Tactical trajectory updated.":"Trajectoire tactique actualisée."):special?(en?"Tactical systems engaged. Awaiting your orders.":"Systèmes tactiques engagés. En attente de vos ordres."):recoveryAvailable?(en?"Command requests tactical support.":"Le commandement requiert un soutien tactique."):state?.pendingFigures.length?(en?"Radar has detected a hostile signature.":"Le radar a détecté une signature hostile."):state?.pendingNumeric?(en?"Incoming fighter identified by command.":"Renfort identifié par le poste de commandement."):(en?"Command channel open.":"Canal du commandement ouvert.");
  const scannerAction=fallbackActions.find(a=>a.type==="draw-card"||a.type==="draw-search"||a.type==="draw-replacement"||a.type==="skip-replacement");
  const scannerLabel=scannerAction?.type==="skip-replacement"?(en?"Engage combat":"Engager le combat"):scannerAction?.type==="draw-replacement"?(en?"Reveal replacement":"Révéler le renfort"):(en?"Reveal next card":"Révéler la prochaine carte");
  const equipmentCount=equipmentSlots.filter(id=>specialThunderActions(legal,id).length>0).length;
  const result = state ? getThunderfighterResult(state) : null;
  const search = state ? getSearchPresentation(state) : null;
  const placement = state && state.pendingFigures.length ? getFigurePlacementOptions(state) : null;
  const revealed=search?.visible?search.revealedNumerics:[];
  const detail=state&&inspected?thunderCardView(state,inspected,language,revealed):null;
  function renderTransfer(){if(!transfer)return null;const view=thunderCardView(transfer.before,transfer.id,language);return view?<span className="tf-drop-preview tf-transfer-arrival" data-suit={view.suit??"joker"} aria-hidden="true"><ThunderCardFace card={view}/></span>:null;}
  function renderCard(id:string){const view=state?thunderCardView(state,id,language,revealed):null;return view?<ThunderTacticalCard key={id} card={view} locale={language} onInspect={()=>{playThunderSound("activation","sounds",.4);inspectTrigger.current=document.activeElement as HTMLElement;setInspected(id);}}/>:null;}
  if(state&&state.outcome!=="in-progress")return <ThunderfighterEnding state={state} tutorial={tutorial} language={language} busy={busy} notice={notice} onReplay={()=>void replay()} onExitTutorial={onExitTutorial}/>;
  return <section className={`thunder-board${tutorial?" tf-training":""}${state?.outcome==="in-progress"?" tf-live":""}`} aria-labelledby="thunder-title" onKeyDown={event=>{if(event.key==="Escape"&&!event.defaultPrevented&&(selection||targetChoice||special||canUndo)&&!inspected){event.preventDefault();event.stopPropagation();if(!busy)void cancelOrder();}}}>
    <dialog ref={missionDialog} className="tf-mission-dialog tf-ending-dialog" onClose={()=>{setMissionOpen(false);document.querySelector<HTMLButtonElement>(".tf-header-back")?.focus({preventScroll:true});}} data-i18n-ignore aria-label={en?"Mission menu":"Menu de mission"} onCancel={e=>{e.preventDefault();e.stopPropagation();if(!committing.current)missionDialog.current?.close();}} onKeyDown={e=>{if(e.key==="Escape"){e.preventDefault();e.stopPropagation();if(!busy)missionDialog.current?.close();}}}>
      <header><div><small>THUNDERFIGHTER</small><h3>{missionConfirm?(en?"AUTHORIZE WITHDRAWAL":"AUTORISER LE REPLI"):(en?"MISSION IN PROGRESS":"MISSION EN COURS")}</h3></div></header>
      <div className="tf-mission-content">
        <div className="tf-mission-metrics"><span>{en?"Neutralized":"Neutralisés"}<strong>{state?.defeatedFigures?.length??0}/12</strong></span><span>{en?"Deck":"Pioche"}<strong>{state?.drawPile.length??0}</strong></span><span>{en?"Reserve":"Réserve"}<strong>{state?.specialReserve.length??0}</strong></span></div>
        {missionConfirm?<><p>{tutorial?(en?"End this training without recording statistics?":"Terminer cet entraînement sans enregistrer de statistiques ?"):(en?"End this mission permanently? It will count as an abandonment, not a defeat.":"Mettre définitivement fin à cette mission ? Elle sera comptée comme un abandon, pas une défaite.")}</p><button type="button" className="tf-mission-danger" disabled={busy} onClick={()=>void abandonMission()}>{en?"Confirm abandonment":"Confirmer l’abandon"}</button><button type="button" disabled={busy} onClick={()=>setMissionConfirm(false)}>{en?"Cancel":"Annuler"}</button></>:<><button type="button" onClick={()=>{playThunderSound("activation","sounds",.5);missionDialog.current?.close();}}>{en?"Resume mission":"Reprendre la mission"}</button><button type="button" disabled={busy} onClick={()=>{missionDialog.current?.close();onMissionExit?.();}}>{tutorial?(en?"Leave training":"Quitter l’entraînement"):(en?"Suspend mission":"Suspendre la mission")}</button><button type="button" className="tf-mission-danger" onClick={()=>setMissionConfirm(true)}>{en?"Abandon mission":"Abandonner la mission"}</button></>}
        {missionError?<p role="alert">{missionError}</p>:null}
      </div>
    </dialog>
    <h2 id="thunder-title" className="thunder-sr-only">Poste de commandement</h2>
    {!state?<p className="thunder-notice" role="status" aria-live="polite">{notice}</p>:null}
    {!state ? <button type="button" className="primary-action" onClick={() => void start()} disabled={busy}>Commencer une partie</button> : <>
      <div className="thunder-metrics">
        <span><small>Pioche</small><strong>{state.drawPile.length}</strong></span>
        <span><small>Ennemis neutralisés</small><strong>{result?.defeatedCount} / 12</strong><span className="tf-progress" aria-hidden="true">{Array.from({length:12},(_,i)=><i key={i} data-filled={i<(result?.defeatedCount??0)} data-complete={result?.defeatedCount===12}/>)}</span></span>
        <span><small>Réserve</small><strong>{state.specialReserve.length}</strong></span>
      </div>

      <div className="tf-combat-layout">
      <h3 className="thunder-sr-only">Champ de bataille · 3 × 3</h3>
      <div className="thunder-battlefield" data-ready="true" data-dragging={!!ghost&&!ghost.returning}>
        {effect?<span key={effect.serial} className="tf-battle-effect" data-effect={effect.kind} data-action={effect.action} aria-hidden="true"/>:null}
        <svg className="tf-shot-overlay" viewBox="0 0 500 500" aria-hidden="true">
          {(shotPreview.length?shotPreview:effect?.shots??[]).map(shot=>{
            const xy=(cell:number)=>[150+100*(cell%3),150+100*Math.floor(cell/3)];
            const sector=[[150,50],[250,50],[350,50],[450,150],[450,250],[450,350],[350,450],[250,450],[150,450],[50,350],[50,250],[50,150]][shot.slot];
            const [x,y]=xy(shot.trigger),[tx,ty]=sector;
            return <g key={shot.figureId} className={shotPreview.length?"tf-shot-preview":"tf-shot-live"} data-success={shot.success} data-figure={shot.figureId}>
              <path d={`M${x} ${y}L${tx} ${ty}`} pathLength="1"/>
              {shot.contributors.map(c=>{const [cx,cy]=xy(c.cell);return <g key={c.cell} data-contributes={c.power>0}><rect x={cx-43} y={cy-43} width="86" height="86" rx="7"/><text x={cx+23} y={cy+28} textAnchor="middle">+{c.power}</text></g>;})}
              {!shotPreview.length?<><image className="tf-v2-laser" href={import.meta.env.BASE_URL+"assets/hud/thunderfighter/v2/tf-effect-laser.png"} x="0" y="-12" width={Math.hypot(tx-x,ty-y)} height="24" preserveAspectRatio="none" transform={`translate(${x} ${y}) rotate(${Math.atan2(ty-y,tx-x)*180/Math.PI})`}/><image className="tf-v2-impact" href={import.meta.env.BASE_URL+"assets/hud/thunderfighter/v2/tf-effect-impact.png"} x={tx-45} y={ty-45} width="90" height="90"/></>:null}<circle cx={tx} cy={ty} r="31"/>
              <text x={tx} y={ty+24} textAnchor="middle">{shot.power}/{shot.resistance}</text>
            </g>;
          })}
        </svg>
        <div className="thunder-top-slots">{figures.slice(0, 3).map((id, i) => <div key={i} className="thunder-slot" data-tf-kind="sector" data-tf-index={i} data-auto-transfer={(transfer?.kind==="officer"&&transfer.slot===i)||undefined} data-armor-target={armorRequired&&targetState("sector",i)==="legal"||undefined} data-target-state={targetState("sector",i)}><small>Nord {i + 1}</small>{id ? renderCard(id) : <span className="tf-empty" aria-label="Libre">·</span>}{(transfer?.kind==="officer"&&transfer.slot===i)?renderTransfer():renderPreview("sector",i)}{renderTarget("sector",i)}</div>)}</div>
        <div className="thunder-middle">
          <div className="thunder-side-slots">{[11, 10, 9].map(i => <div className="thunder-slot" key={i} data-tf-kind="sector" data-tf-index={i} data-auto-transfer={(transfer?.kind==="officer"&&transfer.slot===i)||undefined} data-armor-target={armorRequired&&targetState("sector",i)==="legal"||undefined} data-target-state={targetState("sector",i)}><small>Ouest {i - 8}</small>{figures[i] ? renderCard(figures[i]!) : <span className="tf-empty" aria-label="Libre">·</span>}{(transfer?.kind==="officer"&&transfer.slot===i)?renderTransfer():renderPreview("sector",i)}{renderTarget("sector",i)}</div>)}</div>
          <div className="thunder-grid">{state.grid.map((pile, i) => <div className="thunder-pile" key={i} data-tf-kind="pile" data-tf-index={i} data-singularity-transfer={transfer?.kind==="singularity"?(transfer.from===i?"source":transfer.to===i?"destination":undefined):undefined} onPointerEnter={event=>{if(event.pointerType==="mouse"&&!drag.current)setAim({kind:"pile",index:i});}} onPointerLeave={()=>{if(!drag.current)setAim(null);}} data-target-state={targetState("pile",i)}>
            {(()=>{const count=pile.length+(selection?.type==="place-number"&&selection.cell===i||selection?.type==="reassign"&&selection.to===i?1:0);return count>1?<strong aria-label={`Pile ${i + 1} · ${count} carte(s)`} data-preview-count={count}>×{count}</strong>:null;})()}
            {transfer?.kind==="singularity"&&transfer.from===i&&pile.length>1?<div className="tf-transfer-underlying" aria-hidden="true">{(()=>{const view=thunderCardView(state,pile[pile.length-2],language);return view?<span className="tf-drop-preview" data-suit={view.suit??"joker"}><ThunderCardFace card={view}/></span>:null;})()}</div>:null}
            {pile.length ? renderCard(pile[pile.length - 1]) : <span aria-label="Emplacement vide">—</span>}{transfer?.kind==="singularity"&&transfer.to===i?renderTransfer():renderPreview("pile",i)}{renderTarget("pile",i)}
          </div>)}</div>
          <div className="thunder-side-slots">{[3, 4, 5].map(i => <div className="thunder-slot" key={i} data-tf-kind="sector" data-tf-index={i} data-auto-transfer={(transfer?.kind==="officer"&&transfer.slot===i)||undefined} data-armor-target={armorRequired&&targetState("sector",i)==="legal"||undefined} data-target-state={targetState("sector",i)}><small>Est {i - 2}</small>{figures[i] ? renderCard(figures[i]!) : <span className="tf-empty" aria-label="Libre">·</span>}{(transfer?.kind==="officer"&&transfer.slot===i)?renderTransfer():renderPreview("sector",i)}{renderTarget("sector",i)}</div>)}</div>
        </div>
        <div className="thunder-bottom-slots">{[8, 7, 6].map(i => <div className="thunder-slot" key={i} data-tf-kind="sector" data-tf-index={i} data-auto-transfer={(transfer?.kind==="officer"&&transfer.slot===i)||undefined} data-armor-target={armorRequired&&targetState("sector",i)==="legal"||undefined} data-target-state={targetState("sector",i)}><small>Sud {i - 5}</small>{figures[i] ? renderCard(figures[i]!) : <span className="tf-empty" aria-label="Libre">·</span>}{(transfer?.kind==="officer"&&transfer.slot===i)?renderTransfer():renderPreview("sector",i)}{renderTarget("sector",i)}</div>)}</div>
      </div>
      </div>
      <section className="tf-transmission-band" data-aiming={aiming} data-tone={transmissionTone} data-i18n-ignore aria-label={en?"Tactical transmission":"Transmission tactique"}>
        <span className="tf-radio-symbol" aria-hidden="true">◈</span>
        <span className="thunder-sr-only" role="status">{transmissionTitle} — {transmissionInstruction} — {narrative}</span>
        <div className="tf-radio-ticker" tabIndex={0} aria-label={transmissionTitle+" — "+transmissionInstruction+" — "+narrative}>
          <div className="tf-radio-track" key={transmissionTitle+transmissionInstruction+narrative}>
            {[0,1].map(index=><span className="tf-radio-segment" key={index} aria-hidden="true"><strong>{transmissionTitle}</strong> — {transmissionInstruction} · {narrative}<i> ◈ </i></span>)}
          </div>
        </div>
      </section>
      <div className="thunder-action-zone tf-console-hero tf-console-v33 tf-console-v34 tf-console-v35" data-console-tone={transmissionTone} data-console-phase={selection?"confirm":special?"special":state.phase==="searching"?"search":state.pendingNumeric||state.pendingFigures.length?"place":"draw"}>
<div className="tf-console-heading" data-i18n-ignore><strong>{en?"TACTICAL COMMAND":"COMMANDEMENT TACTIQUE"}</strong><span className="tf-console-signal">{tutorial?<span className="tf-training-guide">{en?"Training · no save":"Entraînement · sans sauvegarde"}</span>:transmissionTone==="special"?(en?"ENGAGED":"ACTIF"):transmissionTone==="alert"?(en?"ALERT":"ALERTE"):(en?"ONLINE":"OPÉRATIONNEL")}</span></div>
<div className="tf-current-card tf-hero-card" data-reveal={effect?.kind==="radar"} data-auto-transfer={transfer?.kind==="officer"||undefined} data-i18n-ignore>      {state.pendingFigures[0] ? <div className="tf-pending-card tf-drag-source" {...dragHandlers(state.pendingFigures[0],null)}>{renderCard(state.pendingFigures[0])}<div className="tf-action-copy"><p className="thunder-pending" data-i18n-ignore><strong>{thunderCardLabel(state.pendingFigures[0],language)}</strong>. {placement?.mode === "rescue" ? (en?"Choose a free sector.":"Choisissez un secteur disponible.") : ""}{initialDeployment?<small className="tf-deploy-progress"> · {en?"Deployment":"Déploiement"} {deployed+1}/{deployed+state.pendingFigures.length}</small>:null}</p></div></div> : null}
      {state.pendingNumeric ? <div className="tf-pending-card tf-drag-source" {...dragHandlers(state.pendingNumeric,null)}>{renderCard(state.pendingNumeric)}<div className="tf-action-copy"><p className="thunder-pending" data-i18n-ignore><strong>{thunderCardLabel(state.pendingNumeric,language)}</strong>.</p></div></div> : null}
{!state.pendingNumeric&&!state.pendingFigures.length?<button type="button" className="tf-idle-transmission tf-scanner" data-i18n-ignore disabled={busy||!scannerAction||!!selection||!!targetChoice||!!special} onClick={()=>{if(scannerAction)choose(scannerAction);}} aria-label={scannerAction?scannerLabel:(en?"Awaiting orders":"En attente d’ordres")}>
<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="none" stroke="#418f83">{[12,24,36,46].map(radius=><circle key={radius} cx="50" cy="50" r={radius}/>)}<path d="M4 50H96M50 4V96" strokeDasharray="2 3"/></g><g className="tf-scanner-sweep"><path d="M50 50L4 50A46 46 0 0 1 50 4Z" fill="#68ffbe" opacity=".17"/><path d="M50 50V4" stroke="#8affc8" strokeWidth="2"/></g><circle cx="50" cy="50" r="2" fill="#aaffd8"/></svg><strong>{scannerAction?scannerLabel:(en?"RADAR STANDBY":"RADAR EN VEILLE")}</strong></button>:null}

</div>
      <div className="thunder-confirm tf-critical-controls" role="group" aria-label={en?"Critical commands":"Commandes critiques"} data-selected={!!selection} data-i18n-ignore>
        <p className="tf-preview-line thunder-sr-only" aria-live="polite">{selection&&preview?preview.message:null}</p>
        {shotPreview.length?<div className="thunder-sr-only" aria-live="polite" data-i18n-ignore>{shotPreview.map(shot=><p key={shot.figureId}>{thunderCardView(state,shot.figureId,language)?.label}: {shot.power}/{shot.resistance} — {shot.success?(en?"Target neutralized":"Cible neutralisée"):(en?"Insufficient power":"Puissance insuffisante")}. {shot.contributors.map(c=>c.power).join(" + ")}.</p>)}</div>:null}

        <button type="button" className="back-link tf-critical-cancel" disabled={busy||!(selection||special||targetChoice||canUndo)} onClick={()=>void cancelOrder()} data-undo={undoReady}>
          <span className="tf-critical-indicator" aria-hidden="true"/><span className="tf-critical-symbol" aria-hidden="true">{undoReady?"↶":"×"}</span><strong>{en?"CANCEL":"ANNULER"}</strong><small>{undoReady?(en?"Last order":"Dernier ordre"):en?"Order":"Ordre"}</small>
        </button>
        <button ref={confirmButton} type="button" className="primary-action tf-critical-validate" disabled={busy||!selection||!preview?.accepted} onClick={()=>void confirm()}>
          <span className="tf-critical-indicator" aria-hidden="true"/><span className="tf-critical-symbol" aria-hidden="true">✓</span><strong>{en?"VALIDATE":"VALIDER"}</strong><small>{selection?.type==="assign-armor"?(en?"Armor":"Blindage"):selection?.type==="extract"?(en?"Extraction":"Extraction"):selection?.type==="reassign"?(en?"Maneuver":"Manœuvre"):selection?.type==="start-replacement"?(en?"Replacement":"Remplacement"):(en?"Order":"Ordre")}</small>
        </button>
      </div>
      <section className="tf-special-console tf-hero-arsenal" aria-label={en?"Tactical arsenal":"Arsenal tactique"} data-i18n-ignore>
        <div className="tf-equipment-heading"><h3>{en?"TACTICAL ARSENAL":"ARSENAL TACTIQUE"}</h3><span>{equipmentCount} {en?"ready":"disponible(s)"}</span></div>
        <div className="tf-special-list">{equipmentSlots.map(id=>{
          const held=state.specialReserve.includes(id),spent=state.spentSpecials.includes(id);
          const available=specialThunderActions(legal,id).length>0;
          const view=held?thunderCardView(state,id,language,revealed):null;
          const label=thunderCardLabel(id,language);
          const joker=id.startsWith("joker-");
          const faction=joker?"Singularity":label.split(" · ").at(-1);
          const slotStatus=spent?"spent":!held?"absent":available?"ready":"locked";
          if(!held)return <div key={id} className="tf-equipment-empty" data-faction={faction} data-equipment-id={id} data-equipment-status={slotStatus} aria-label={label+" · "+(spent?(en?"Spent":"Consommé"):(en?"Not held":"Non détenu"))}><strong>{joker?"S":"α"}</strong><small>{joker?id.slice(-1):label.split(" · ").at(-1)}</small><span>{spent?"×":"—"}</span></div>;
          return <div key={id} data-equipment-id={id} data-equipment-status={slotStatus} data-active={special?.cardId===id} data-recovery={recoveryAvailable&&available&&!special&&!selection} data-faction={faction} className="tf-special-unit tf-drag-source" {...dragHandlers(id,special?.cardId===id?special:{cardId:id})}>{renderCard(id)}<button type="button" className="secondary-action tf-special-use" data-special-id={id} title={view?.rule} aria-label={(en?"Use ":"Utiliser ")+label+" · "+(view?.rule??"")} aria-pressed={special?.cardId===id} data-i18n-ignore disabled={busy||!available} onClick={event=>{setAim(null);if(special?.cardId===id){cancelSelection();return;}playThunderSound("lock","sounds",.4);specialTrigger.current=event.currentTarget;setSelection(null);setTargetChoice(null);setSpecial({cardId:id});}}><small>{special?.cardId===id&&!selection?(en?"Cancel":"Annuler"):joker?"S "+id.slice(-1):view?.faction}</small><span className="tf-equipment-lamp" aria-hidden="true"/></button></div>;
        })}</div>

      </section>
      <div className="tf-console-controls tf-hero-controls" data-exception={!!targetChoice||fallbackActions.some(a=>a!==scannerAction)||!!search?.visible}>
      {search?.visible ? <section className="thunder-search" aria-label="Recherche">
        <button type="button" className="secondary-action tf-search-history" data-i18n-ignore onClick={()=>{playThunderSound("activation","sounds",.4);searchDialog.current?.showModal();}}>{en?"Revealed cards":"Cartes révélées"} · {search.revealedNumerics.length}</button>
        <dialog ref={searchDialog} className="tf-help-dialog" aria-label={en?"Revealed cards":"Cartes révélées"}><button type="button" className="tf-dialog-close" data-i18n-ignore onClick={()=>{playThunderSound("activation","sounds",.3);searchDialog.current?.close();}}>{en?"Close":"Fermer"}</button><p data-i18n-ignore>{en?"Revealed cards return to the bottom of the deck.":"Les cartes révélées seront replacées sous la pioche."}</p><div className="thunder-reserve tf-search-cards">{search.revealedNumerics.map(id => renderCard(id))}</div></dialog>
        {search.integrityStatus === "invalid" ? <p role="alert">La partie ne peut pas continuer normalement.</p> : null}
      </section> : null}
      <div className="tf-command-line">
      <h3 className="thunder-sr-only">Actions autorisées</h3>
      {state.outcome === "in-progress" && !selection && (targetChoice||fallbackActions.some(a=>a!==scannerAction)||legal.length===0) ? <div className="thunder-actions">
        
        {targetChoice?<div className="tf-target-choices"><p data-i18n-ignore>{en?"Choose an action":"Choisissez une action"}</p>{ambiguousActions.map((action,index)=><button type="button" className="secondary-action" key={index} disabled={busy} onClick={()=>choose(action)}>{actionLabel(action)}</button>)}</div>:null}
        {legal.length ? fallbackActions.filter(action=>action!==scannerAction).map((action, index) =>
          <button type="button" className={action.type==="draw-card"||action.type==="skip-replacement"?"secondary-action tf-draw-command":"secondary-action"} key={index} disabled={busy} onClick={() => choose(action)}>{action.type==="draw-card"?<><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 8 9-5 9 5-9 5zM3 12l9 5 9-5M3 16l9 5 9-5" fill="none" stroke="currentColor" strokeWidth="1.6"/></svg><span data-i18n-ignore>{en?"Reveal next card":"Révéler la prochaine carte"}</span><span className="tf-draw-chevron" aria-hidden="true">›</span></>:action.type==="draw-search"?<span data-i18n-ignore>{en?"Reveal next card":"Révéler la prochaine carte"}</span>:action.type==="skip-replacement"?<span data-i18n-ignore>{en?"Engage combat":"Engager le combat"}</span>:action.type==="draw-replacement"?<span data-i18n-ignore>{en?"Reveal replacement":"Révéler le renfort"}</span>:actionLabel(action)}</button>
        ) : <p>Aucune action disponible.</p>}
      </div> : null}
      
      </div>
      </div>
      <p className="thunder-notice tf-action-status" role="status" aria-live="polite" data-transient={/^(Coup enregistré|Coup d’entraînement) :/.test(notice)}>{notice}</p>
      </div>

    </>}
    {ghost?<img className={`tf-drag-ghost${ghost.returning?" returning":""}`} src={thunderArt[ghost.id]} style={{left:ghost.x,top:ghost.y}} alt="" aria-hidden="true"/>:null}
    {detail?<ThunderCardDetail card={detail} locale={language} onClose={closeInspect}/>:null}
  </section>;
}
