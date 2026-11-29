import test from "node:test";
import assert from "node:assert/strict";
import {grimManualPages,grimManualChapters} from "../src/application/grim-delve-manual.ts";
import {grimCardView} from "../src/application/grim-delve-art.ts";
test("Grim Delve manual has eight chapters and 24 bilingual pages",()=>{assert.equal(grimManualChapters.length,8);assert.equal(grimManualPages.length,24);assert.deepEqual(grimManualChapters.map((_,i)=>grimManualPages.filter(p=>p[0]===i+1).length),[2,2,3,3,7,2,2,3]);for(const p of grimManualPages){assert.ok(p[1]&&p[2]&&p[3]&&p[4]);if(p[5].includes("-"))for(const id of p[5].split(",")){assert.ok(grimCardView(id,"fr").title);assert.ok(grimCardView(id,"en").title);}}});

import {grimManualChapterDetails,grimManualTakeaways,grimManualTips} from "../src/application/grim-delve-manual.ts";
import {grimDelveEngine} from "../src/games/clear-the-dungeon/engine.ts";
test("all manual pages have bilingual takeaways and tips",()=>{assert.equal(grimManualChapterDetails.length,8);for(const entries of [grimManualTakeaways,grimManualTips]){assert.equal(entries.length,24);assert.ok(entries.every(e=>e.length===2&&e.every(Boolean)));}});
function fixture(hand){const s=grimDelveEngine.createInitialState({seed:42});const monsters=s.columns.flat().filter(id=>id!=="spades-13");s.columns=[["spades-13",...monsters.slice(0,2)],monsters.slice(2,5),monsters.slice(5,8),monsters.slice(8,11)];s.visibleMonsters=s.columns.map(c=>c[0]);s.drawPile=[...s.hand,...s.drawPile].filter(id=>!hand.includes(id));s.hand=hand;assert.ok(grimDelveEngine.validateState(s).valid);return s;}
const place=cardId=>({type:"place-power",cardId,monsterId:"spades-13"});
const trigger=cardId=>({type:"trigger-attack",cardId,monsterId:"spades-13"});
function accepted(s,a){const r=grimDelveEngine.transition(s,a);assert.equal(r.accepted,true);return r.state;}
test("manual first power minimum and insufficient second power",()=>{const s=fixture(["hearts-2","hearts-3","clubs-5"]);assert.equal(grimDelveEngine.transition(s,place("hearts-2")).accepted,false);const next=accepted(s,place("hearts-3"));assert.equal(grimDelveEngine.transition(next,place("clubs-5")).accepted,false);});
test("manual 8 + 5 and matching trigger defeat Lich King",()=>{let s=fixture(["hearts-8","clubs-5","spades-2"]);s=accepted(s,place("hearts-8"));s=accepted(s,place("clubs-5"));s=accepted(s,trigger("spades-2"));assert.ok(s.defeated.includes("spades-13"));});
test("manual wrong faction and 5 + 5 rejected independently",()=>{let s=fixture(["hearts-5","clubs-5","clubs-2"]);s=accepted(s,place("hearts-5"));assert.equal(grimDelveEngine.transition(s,place("clubs-5")).accepted,false);s=fixture(["hearts-8","clubs-5","clubs-2"]);s=accepted(s,place("hearts-8"));s=accepted(s,place("clubs-5"));assert.equal(grimDelveEngine.transition(s,trigger("clubs-2")).accepted,false);});
test("manual two distinct Jokers can act as power and trigger",()=>{let s=fixture(["joker-1","hearts-3","joker-2"]);s=accepted(s,place("joker-1"));s=accepted(s,place("hearts-3"));s=accepted(s,trigger("joker-2"));assert.ok(s.defeated.includes("spades-13"));});
