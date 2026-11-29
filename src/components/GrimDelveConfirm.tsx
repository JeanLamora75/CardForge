import {useEffect,useId,useRef} from "react";
import type {ReactNode} from "react";
import {playGrimSound} from "../application/grim-delve-audio.ts";
import "./GrimDelveConfirm.css";
export default function GrimDelveConfirm({title,confirmLabel,cancelLabel,danger="normal",onConfirm,onCancel,children}:{title:string;confirmLabel:string;cancelLabel:string;danger?:string;onConfirm:()=>void;onCancel:()=>void;children:ReactNode}){
 const ref=useRef<HTMLDialogElement>(null),cancel=useRef<HTMLButtonElement>(null),done=useRef(false),id=useId();
 const art=import.meta.env.BASE_URL+"art/";
 useEffect(()=>{const d=ref.current;if(!d)return;const previous=document.activeElement as HTMLElement|null;d.showModal();cancel.current?.focus();playGrimSound("button");return()=>{if(d.open)d.close();if(previous?.isConnected)previous.focus();};},[]);
 function finish(accept:boolean){if(done.current)return;done.current=true;playGrimSound(accept?"button":"close");if(accept)onConfirm();else onCancel();}
 return <dialog ref={ref} className="gd-confirm-theme" data-danger={danger} data-i18n-ignore aria-labelledby={id} onCancel={e=>{e.preventDefault();e.stopPropagation();finish(false);}} onKeyDown={e=>{if(e.key==="Escape"){e.preventDefault();e.stopPropagation();finish(false);}}}>
 <div className="gd-confirm-inner" style={{backgroundImage:"url("+import.meta.env.BASE_URL+"assets/manual/grim-delve/leather-texture.png)"}}>
 <header><img src={art+"hud/grim-delve/skull.webp"} alt=""/><h2 id={id}>{title}</h2></header>
 <div className="gd-confirm-body">{children}</div>
 <div className="gd-confirm-actions"><button type="button" className="gd-confirm-danger" onClick={()=>finish(true)}>{confirmLabel}</button><button ref={cancel} type="button" style={{backgroundImage:"url("+art+"buttons/grim-delve/primary.webp)"}} onClick={()=>finish(false)}>{cancelLabel}</button></div>
 </div></dialog>;
}
