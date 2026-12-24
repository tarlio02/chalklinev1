// "Save to Notes": what a board object becomes in a note, and that a hidden quiz answer never gets written down.
import fs from "node:fs";import assert from "node:assert";
const s=fs.readFileSync(new URL("../../app/whiteboard.html",import.meta.url),"utf8");
const a=s.indexOf('const NOTE_MUTED='),b=s.indexOf("async function boardToNote()");assert(a>0&&b>a);
const hx=t=>String(t==null?"":t).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"),CK={key:{t:"KEY",c:"#000"},def:{t:"DEFINITION",c:"#077"}};
const {noteInline,noteBlocks}=new Function("hx","CK",s.slice(a,b)+";return{noteInline,noteBlocks}")(hx,CK);
assert.equal(noteInline("**hi** $x^2$ costs $5"),'<b>hi</b> <span class="mj" data-tex="x^2"></span> costs $5');
assert(!noteInline("<img onerror=x>").includes("<img"));
assert(noteInline('$a"b$').includes("&quot;"));
const quiz={kind:"quiz",data:{q:"Q?",opts:["one","two"],answer:1,expl:"because",key:{answer:"two",explanation:"because"}}};
const hid=noteBlocks(quiz).join("");assert(!hid.includes("✅")&&!hid.includes("because"));
quiz.data.solved=true;const shown=noteBlocks(quiz).join("");assert(shown.includes("✅ <b>B) two</b>")&&shown.includes("because"));
const eq=noteBlocks({kind:"equation",latex:"\\begin{aligned}2x&=4\\\\x&=2\\end{aligned}",why:["","halve"]});
assert.equal(eq.length,3);assert(eq[0].includes('data-tex="2x=4"')&&eq[1].includes("halve"));
assert(noteBlocks({kind:"table",data:{rows:[["a","b"],["1","2"]]}})[0].startsWith("<table><tbody><tr><td><b>a</b>"));
assert.equal(noteBlocks({kind:"plot"}),null);
const n=fs.readFileSync(new URL("../../app/notes.html",import.meta.url),"utf8");
assert(n.includes("const PAPERS_N = ['ruled', 'blank', 'dotted', 'grid']")&&n.includes('data-paper="grid"')&&n.includes(".note-page.grid::before"));
console.log("notes export: all passed");
// Notes: one paper for the whole note; sideways mode is a book, not a strip that slides
assert(!n.includes("paper-all-btn")&&n.includes("if(pick) pagesN.forEach"));
assert(n.includes("function startTurnN(")&&!n.includes("--stackw")&&!n.includes("scroll-snap-type"));
console.log("notes book: all passed");
