import test from "node:test";
import assert from "node:assert/strict";
import {midnightManualPages as pages,midnightManualChapters as chapters} from "../src/application/midnight-manual.ts";
import {midnightCardArt} from "../src/application/midnight-card-art.ts";
import {midnightSyndicateEngine as engine} from "../src/games/loot-the-loop/engine.ts";
test("MS-RULES: 24 bilingual pages, eight chapters and real card references",()=>{
 assert.equal(pages.length,24);assert.equal(chapters.length,8);
 assert.deepEqual(chapters.map((_,i)=>pages.filter(p=>p.chapter===i+1).length),[2,3,2,2,5,3,3,4]);
 assert.equal(new Set(pages.map(p=>p.id)).size,24);
 for(const p of pages){for(const l of ["fr","en"]){assert.ok(p[l].title&&p[l].body&&p[l].tip);assert.doesNotMatch(p[l].body,/\b(?:Joker|Valet|Dame|Roi|Ace|Jack|Queen|King)\b/i);}for(const id of p.cards)assert.ok(id==="back"||midnightCardArt[id]);}
});
test("MS-M21 example matches engine outcomes",()=>{
 const s=engine.createInitialState({seed:42});
 const ids=["hearts-2","hearts-4","hearts-11","spades-5","clubs-6"];
 s.deck=[...ids.map((id,i)=>({id,faceUp:i!==3})),...s.deck.filter(c=>!ids.includes(c.id))];
 assert.equal(engine.transition(s,{type:"explore",distance:2}).state.outcome,"loss");
 const safe=engine.transition(s,{type:"explore",distance:4});assert.ok(safe.accepted);assert.equal(safe.state.loot[0].id,"clubs-6");
});
