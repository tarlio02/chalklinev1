// "Save to Notes": what a board object becomes in a note, and that a hidden quiz answer never gets written down.
import fs from "node:fs";import assert from "node:assert";
const s=fs.readFileSync(new URL("../../app/whiteboard.html",import.meta.url),"utf8");
const a=s.indexOf('const NOTE_MUTED='),b=s.indexOf("async function boardToNote()");assert(a>0&&b>a);
const money=s.slice(s.indexOf("const MNY="),s.indexOf("\n}",s.indexOf("function moneySafe(t,tex){"))+2);   // the dollar-sign helpers the notes code uses
const MC="#1d4ed8",KEYC="#c2410c",INK="#1d2b2a",TITLEC="#3730a3",HEADC=TITLEC,SECPAL=[{c:"#1d4ed8",u:"#93c5fd"}],palOf=s=>s.hc!=null?SECPAL[s.hc%1]:null,deTeX=t=>String(t);
const hx=t=>String(t==null?"":t).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"),CK={key:{t:"KEY",c:"#000"},def:{t:"DEFINITION",c:"#077"}};
const {noteInline,noteBlocks}=new Function("hx","CK","MC","KEYC","INK","TITLEC","HEADC","SECPAL","palOf","deTeX",money+"\n"+s.slice(a,b)+";return{noteInline,noteBlocks}")(hx,CK,MC,KEYC,INK,TITLEC,HEADC,SECPAL,palOf,deTeX);
assert.equal(noteInline("**hi** $x^2$ costs $5"),'<span style="color:#c2410c;text-decoration:underline;text-decoration-color:#c2410c">hi</span> <span style="color:#1d4ed8"><span class="mj" data-tex="x^2"></span></span> costs $5');
assert(!noteInline("<img onerror=x>").includes("<img"));
assert(noteInline('$a"b$').includes("&quot;"));
const quiz={kind:"quiz",data:{q:"Q?",opts:["one","two"],answer:1,expl:"because",key:{answer:"two",explanation:"because"}}};
const hid=noteBlocks(quiz).join("");assert(!hid.includes("✅")&&!hid.includes("because"));
quiz.data.solved=true;const shown=noteBlocks(quiz).join("");assert(shown.includes("✅ B) two")&&shown.includes("because"));
const eq=noteBlocks({kind:"equation",latex:"\\begin{aligned}2x&=4\\\\x&=2\\end{aligned}",why:["","halve"]});
assert.equal(eq.length,3);assert(eq[0].includes('data-tex="2x=4"')&&eq[1].includes("halve"));
assert(noteBlocks({kind:"table",data:{rows:[["a","b"],["1","2"]]}})[0].startsWith("<table><tbody><tr><td style="));
assert.equal(noteBlocks({kind:"plot"}),null);
const n=fs.readFileSync(new URL("../../app/notes.html",import.meta.url),"utf8");
assert(n.includes("const PAPERS_N = ['ruled', 'blank', 'dotted', 'grid']")&&n.includes('data-paper="grid"')&&n.includes(".note-page.grid::before"));
console.log("notes export: all passed");
// Notes: one paper for the whole note; sideways mode is a book, not a strip that slides
assert(!n.includes("paper-all-btn")&&n.includes("if(pick) pagesN.forEach"));
assert(n.includes("function startTurnN(")&&!n.includes("--stackw")&&!n.includes("scroll-snap-type"));
console.log("notes book: all passed");
// the board's writing: every written line carries the marker font; pens keep an ordinary tool name underneath
assert(noteBlocks({kind:"heading",text:"Hi",num:"2",hc:0}).join("").includes("Patrick Hand"));
assert(n.includes("const FX_N = {")&&n.includes("strokeRecN.fx = toolN")&&n.includes("tn: erasingN ? 'eraser' : baseToolN(toolN)"));
console.log("marker lessons and stylish pens: all passed");
// stylish pens are part of Pro and Max
const ix=fs.readFileSync(new URL("../../index.html",import.meta.url),"utf8");
assert(/free:.*stylePens:false/.test(ix)&&/pro:.*stylePens:true/.test(ix)&&/max:.*stylePens:true/.test(ix)&&ix.includes("pens: { emoji"));
assert(n.includes("if(TOOLS[t].fx && !fxAllowedN(t)) t = 'pen';")&&n.includes("planHasN('stylePens')")&&n.includes("clCredits.has('pen:' + k)"));   // or one pen bought with credits
console.log("stylish pens are paid: all passed");
// lining handwriting up is part of Pro and Max; smoothing is free
assert(/free:.*straighten:false/.test(ix)&&/pro:.*straighten:true/.test(ix)&&/max:.*straighten:true/.test(ix)&&ix.includes("straighten: { emoji"));
assert(n.includes("refineN === 'full' && !straightenOKN() ? 'light'")&&!/if\(refineN [!=]== 'full'/.test(n));
console.log("straightening is paid: all passed");
