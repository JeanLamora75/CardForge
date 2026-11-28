import test from "node:test";
import assert from "node:assert/strict";
import {grimManualPages,grimManualChapters} from "../src/application/grim-delve-manual.ts";
import {grimCardView} from "../src/application/grim-delve-art.ts";
test("Grim Delve manual has eight chapters and 24 bilingual pages",()=>{assert.equal(grimManualChapters.length,8);assert.equal(grimManualPages.length,24);assert.deepEqual(grimManualChapters.map((_,i)=>grimManualPages.filter(p=>p[0]===i+1).length),[2,2,3,3,7,2,2,3]);for(const p of grimManualPages){assert.ok(p[1]&&p[2]&&p[3]&&p[4]);if(p[5].includes("-"))for(const id of p[5].split(",")){assert.ok(grimCardView(id,"fr").title);assert.ok(grimCardView(id,"en").title);}}});
