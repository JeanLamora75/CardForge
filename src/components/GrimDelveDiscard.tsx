import type {Locale} from "../i18n/language.ts";
import {grimCardView} from "../application/grim-delve-art.ts";
import GrimDelveConfirm from "./GrimDelveConfirm.tsx";
export default function GrimDelveDiscard({language,ids,damage,onCancel,onConfirm}:{language:Locale;ids:string[];damage:number;onCancel:()=>void;onConfirm:()=>void}){
 const fr=language==="fr",count=ids.length,after=damage+count;
 const tr=(a:string,b:string)=>fr?a:b;
 const art=import.meta.env.BASE_URL+"art/";
 const cards=fr?count+" carte"+(count===1?"":"s"):count+" card"+(count===1?"":"s");
 const danger=after>=7?"fatal":after===6?"critical":after>=5?"danger":"normal";
 return <GrimDelveConfirm title={tr("Abandonner ces cartes ?","Discard these cards?")} confirmLabel={after>=7?tr("Défausser et perdre","Discard and lose"):tr("Défausser ","Discard ")+cards} cancelLabel={tr("Conserver mes cartes","Keep my cards")} danger={danger} onCancel={onCancel} onConfirm={onConfirm}>
 <p>{tr("Défausse : +","Discard: +")}{count} {tr(count===1?"blessure":"blessures",count===1?"wound":"wounds")}</p>
 <div className="gd-confirm-preview">{ids.map(id=>{const c=grimCardView(id,language);return <figure key={id}><img src={art+c.illustration} alt=""/><figcaption>{c.title}</figcaption></figure>;})}</div>
 <div className="gd-confirm-hearts">{[[tr("État actuel","Current damage"),damage],[tr("Après la défausse","After discard"),after]].map(([label,n])=><div key={label}><span>{label}</span><div className="gd-confirm-heart-row" aria-hidden="true">{Array.from({length:7},(_,i)=><img key={i} src={art+"hud/grim-delve/heart-"+(i<Number(n)?"filled":"empty")+".webp"} alt=""/>)}</div><strong>{n} / 7</strong></div>)}</div>
 <div className="gd-confirm-warning" role="note"><strong>{tr("Action irréversible","Irreversible action")}</strong><p>{after>=7?tr("Cette défausse entraîne une défaite immédiate.","This discard causes immediate defeat."):after===6?tr("La prochaine blessure sera fatale.","The next wound will be fatal."):tr("Blessures avant la défaite : ","Wounds until defeat: ")+(7-after)}</p></div>
 </GrimDelveConfirm>;
}
