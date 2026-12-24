// Checks when things happen in a lesson: how early the tutor can start talking while her reply is still being written, and when each piece of
// writing and each line of a graph is drawn against her words. The code under test is taken straight out of the whiteboard page and the worker.
//   node tools/tests/timing.test.mjs
import { readFileSync } from "node:fs";
const page = readFileSync(new URL("../../app/whiteboard.html", import.meta.url), "utf8"), work = readFileSync(new URL("../../worker.js", import.meta.url), "utf8");
// one top-level function or constant: from its first line to the line before the next top-level statement
const grab = (src, name) => {
  const m = new RegExp("^(?:async )?(?:function " + name + "\\(|(?:const|let) " + name + " ?=)", "m").exec(src);
  if (!m) { console.error(name + " was not found"); process.exit(1); }
  const rest = src.slice(m.index), nl = rest.indexOf("\n") + 1, e = /^(?:(?:async )?function |const |let |var |\/\/|\/\*|\(|\$)/m.exec(rest.slice(nl));
  return rest.slice(0, nl + (e ? e.index : rest.length));
};
const NEED = ["P_SUP", "P_ATOM", "pNorm", "PSTOP", "NUMW", "isNumW", "sylls", "numAt", "pEq", "pLoc", "ANSWER_SAID", "SAY_ASKS", "saySents", "toldAt", "sayToks", "pieceSaid", "lineSaid", "objectCues", "holdAnswers", "stepAt", "sayOf", "firstSayOf", "PIC_TALK", "sayHead", "startHead", "restOfHead", "EARLY_OK", "EARLY_FIG", "earlyOp", "splitEarly"];
const T = new Function("plotMeta", "chartModel", "deTeX", "normalizePlan", "parsePlan", "ttsParts", "spoken", "startEarly", NEED.map((n) => grab(page, n)).join("\n") + "\nreturn {" + NEED.join(",") + "};")(
  (sp) => sp.M || null,
  () => ({ qe: 10, pe: 30, be: 400, p: 120, shift: [{ q: 20, p: 40 }] }),
  (s) => s, (p) => p, (t) => JSON.parse(t),
  (s) => { s = s.replace(/\*\*/g, ""); const o = []; let a = 0; for (const m of s.matchAll(/[.!?]\s+/g)) { if (m.index + 1 - a >= 40) { o.push(s.slice(a, m.index + 1)); a = m.index + m[0].length; } } if (s.slice(a).trim()) o.push(s.slice(a)); return o; },
  (s) => s.replace(/\*\*/g, ""), (st) => ({ st0: st, rest: null }));
const { safeStreamEnd } = new Function(["QUIZ_MARK", "safeStreamEnd"].map((n) => grab(work, n)).join("\n") + "\nreturn {safeStreamEnd};")();
let bad = 0; const eq = (n, got, want) => { const ok = JSON.stringify(got) === JSON.stringify(want); if (!ok) bad++; console.log((ok ? "  ok   " : "  FAIL ") + n + (ok ? "" : "   got " + JSON.stringify(got) + " want " + JSON.stringify(want))); };

/* 1. the reply as it arrives */
const say0 = "Ever wondered why a cold drink costs more at a stadium? It's the exact same can. So what changed?";
const full = JSON.stringify({ steps: [{ say: say0, commands: [{ op: "add_title", id: "t", text: 'A "quoted" {title}' }] }, { say: "Second step.", commands: [] }, { say: "Your turn.", commands: [{ op: "add_quiz", id: "q", answer: "b" }] }, { say: "After the card.", commands: [] }] });
const upTo = (s) => full.indexOf(s) + s.length;
eq("nothing is sent before the reply reaches its first words", safeStreamEnd('{"turn_id":"t1","steps":[{"sa', 0), 0);
eq("what she says first goes word by word", safeStreamEnd(full.slice(0, 60), 0), 60);
eq("...but a half-written escape waits", safeStreamEnd('{"steps":[{"say":"He said \\', 0), '{"steps":[{"say":"He said '.length);
eq("...and nothing of what she writes goes until the step is whole", full.slice(0, safeStreamEnd(full.slice(0, upTo(say0) + 40), 0)).endsWith(say0 + '"'), true);
eq("then each whole step", full.slice(0, safeStreamEnd(full.slice(0, upTo('"Second step.","commands":[]}')), 0)).endsWith('"commands":[]}'), true);
let sent = 0, out = "", stop = -9; for (let i = 1; i <= full.length; i += 7) { if (sent < 0) { stop = i; break; } const e = safeStreamEnd(full.slice(0, i), sent); if (e > sent) out += full.slice(sent, e); sent = e; }
eq("a quiz card and everything after it never leave early", [/quiz|answer|After the card/.test(out), /Second step/.test(out)], [false, true]);
eq("...and when the first step is the quiz, only its spoken words", safeStreamEnd('{"steps":[{"say":"Quick one.","commands":[{"op":"add_quiz","answer":"b"}]},', 0), '{"steps":[{"say":"Quick one."'.length);
eq("a reply that opens with its answers sends nothing", safeStreamEnd('{"answer":"b","steps":[{"say":"Hi there."', 0), -1);
eq("the page reads step 1", T.stepAt(full, -1).st.commands[0].text, 'A "quoted" {title}');
{ const a = T.stepAt(full, -1), b = T.stepAt(full, a.end); eq("...then step 2", b.st.say, "Second step."); }
eq("half a step is not a step", T.stepAt(full.slice(0, upTo("quoted")), -1), null);
eq("her voice is asked for after her first full sentence", [T.firstSayOf(full.slice(0, 40)), T.firstSayOf(full.slice(0, upTo("stadium? It's the")))], [null, "Ever wondered why a cold drink costs more at a stadium?"]);
eq("a first step that does not open with words is left alone", T.firstSayOf('{"steps":[{"commands":[]'), "");

/* 1a. the same, through the worker's own stream */
{ const mk = new Function("secureTutorReply", ["PIC_OPS", "QUIZ_MARK", "safeStreamEnd", "streamTutorReply"].map((n) => grab(work, n)).join("\n") + "\nreturn streamTutorReply;")(async (o) => o.replace(/\\"answer\\":\\"b\\"/, '\\"token\\":1'));
  const run = async (txt, size) => { const enc = new TextEncoder(), body = new ReadableStream({ start(c) { for (let i = 0; i < txt.length; i += size) c.enqueue(enc.encode("data: " + JSON.stringify({ choices: [{ delta: { content: txt.slice(i, i + size) } }] }) + "\n\n")); c.enqueue(enc.encode("data: [DONE]\n\n")); c.close(); } });
    const t = await mk({ body }, {}, {}, null).text(), ev = t.split("\n\n").filter(Boolean).map((x) => x.slice(6)).map((x) => (x === "[DONE]" ? x : JSON.parse(x)));
    return { early: ev.filter((x) => x.choices).map((x) => x.choices[0].delta.content).join(""), hint: ev.findIndex((x) => x.hint), drawn: ev.findIndex((x) => x.choices && /add_drawing/.test(x.choices[0].delta.content)), first: ev.findIndex((x) => x.choices), last: ev[ev.length - 1], final: (ev.find((x) => x.final) || {}).final, n: ev.length }; };
  const r = await run(full, 9); eq("the stream: words, whole steps, nothing of the quiz, then the whole secured reply", [/Second step/.test(r.early), /quiz|answer/.test(r.early), /"answer"/.test(r.final.choices[0].message.content), /After the card/.test(r.final.choices[0].message.content), r.last, r.hint], [true, false, false, true, "[DONE]", -1]);
  const d = JSON.stringify({ steps: [{ say: say0, commands: [{ op: "add_drawing", id: "d", items: Array(60).fill({ t: "line" }) }] }, { say: "Next.", commands: [] }] }), q = await run(d, 40);
  eq("the page hears that a drawing is coming before it is finished", [q.hint > q.first, q.hint < q.drawn, q.early.length > d.length - 10], [true, true, true]); }

/* 1b. a long drawing in the first step: she opens with her first sentence before the step has arrived */
{ const say = 'Every leaf is a **tiny kitchen**, and we are going inside. Think about the last time you cooked. You needed a pot, some heat and something to cook. Now look at the green discs.', js = JSON.stringify({ steps: [{ say, commands: [{ op: "add_drawing", id: "d" }] }] }), w = T.firstSayOf(js.slice(0, js.indexOf("last time") + 4));
  const h = T.sayHead(js.slice(0, js.indexOf("add_drawing")), w); eq("the opening sentence, in her own characters", [w, h], ["Every leaf is a tiny kitchen, and we are going inside.", "Every leaf is a **tiny kitchen**, and we are going inside. Think about the last time you cooked."]);
  eq("...only that sentence while the rest of her words are still coming", T.sayHead(js.slice(0, js.indexOf("pot") + 3), w), "Every leaf is a **tiny kitchen**, and we are going inside.");
  eq("...and never talk about a picture that is not there yet", T.sayHead('{"steps":[{"say":"Look at this leaf, the green one here. It is a kitchen, and we are going right inside it today.","commands":[', "Look at this leaf, the green one here."), "");
  const e = T.startHead(h); T.restOfHead(e, JSON.parse(js).steps[0]); eq("...then the rest of the step, with the drawing, and no word lost or said twice", [e.st0.commands.concat(e.rest.commands).length > 0, h + " " + e.rest.say, e.rest.commands[0].op], [true, say, "add_drawing"]);
  eq("a first sentence with nothing much after it is not said ahead", T.sayHead('{"steps":[{"say":"Every leaf is a tiny kitchen, and we are going inside. Ready?"', "Every leaf is a tiny kitchen, and we are going inside."), ""); }

/* 2. she talks while a picture is still being made */
const st = { say: "Let's look inside a plant cell together, because this is where the magic happens. First, find the big green discs. Those are the chloroplasts, and they catch the light.", commands: [{ op: "add_heading", id: "h", text: "x" }, { op: "add_diagram", id: "d" }, { op: "point", id: "d", at: "chloroplasts" }] };
{ const s = T.splitEarly(st); eq("the talking starts without the picture", [s.now.commands.map((c) => c.op), s.rest.commands.map((c) => c.op)], [["add_heading"], ["add_diagram", "point"]]);
  eq("...and no word is lost", (s.now.say + " " + s.rest.say), st.say); eq("...and the part about the picture waits for it", /chloroplasts/.test(s.now.say), false); }
eq("a table or a graph needs no waiting", T.splitEarly({ say: st.say, commands: [{ op: "add_table", id: "t" }, { op: "add_chart", id: "c" }] }), null);
eq("short words are not split", T.splitEarly({ say: "Look at this.", commands: [{ op: "add_diagram", id: "d" }] }), null);

/* 3. what counts as telling */
const at = (re, s, last) => { const k = T.toldAt(re, s.toLowerCase(), last); return k < 0 ? null : s.slice(k, k + 14); };
eq("a question does not give the answer away", at(T.ANSWER_SAID.E, "Where do the two lines meet?"), null);
eq("...nor does a task", at(T.ANSWER_SAID.E, "Find the equilibrium. Take your time."), null);
eq("...but telling does", at(T.ANSWER_SAID.E, "Where do they meet? They meet at ten boxes."), "meet at ten bo");
const M = { curves: [{ cp: "D", names: ["demand", "demand line"] }, { cp: "S", names: ["supply", "supply line"] }], pts: [{ cp: "E", names: ["equilibrium"] }], areas: [] };
const sd = { id: "mk", kind: "plot", M, data: { chart: { type: "sd" } } }, el = (id, cp) => ({ id, type: "line", customData: cp ? { cp } : {} });
const words = "supply and demand are a tug of war. look at the demand line first. now the supply line. they meet at ten boxes.";
{ const said = T.pieceSaid(sd, words), k = (cp) => words.slice(said.get(cp), said.get(cp) + 11);
  eq("each line of a market is drawn when it is named, not at 'supply and demand'", [k("D"), k("S"), k("E")], ["demand line", "supply line", "meet at ten"]);
  const q = T.objectCues(sd, [el("ax"), el("e1", "E"), el("d1", "D"), el("s1", "S")], { low: words, ptrs: [] });
  eq("the axes first, then the pieces in the order she names them", q.els.map((e) => e.id), ["ax", "d1", "s1", "e1"]); eq("...each waiting for its word", [q.cue.has("ax"), q.cue.has("d1"), q.cue.has("s1"), q.cue.has("e1")], [false, true, true, true]); }
{ const s2 = "at ten rand people buy forty. at twenty rand they buy thirty.", low = s2.toLowerCase(), S = T.saySents(low);
  eq("a row of numbers finds its sentence", ["10,40", "20,30"].map((r) => T.lineSaid(r.split(","), low, S, 0)), [0, 30]); eq("a row she never mentions has none", T.lineSaid(["70", "15"], low, S, 0), -1); }

/* 4. answers wait on a market graph */
const hold = (...steps) => { const p = { steps }; T.holdAnswers(p, new Map()); return p.steps.map((s) => s.commands.map((c) => c.op + (c.hold != null ? "[" + c.hold + "]" : ""))); };
const mk = { op: "add_chart", id: "mk", type: "supply_demand", demand: "50-2q", supply: "20+q" };
eq("the meeting point stays off until she tells it", hold({ say: "Here is the market. Where do they meet?", commands: [{ ...mk }] }, { say: "They meet at ten boxes.", commands: [] }), [["add_chart[E]"], ["update[]"]]);
eq("...or points at it", hold({ say: "Here is the market.", commands: [{ ...mk }] }, { say: "Right there.", commands: [{ op: "point", id: "mk", gx: 10, gy: 30 }] }), [["add_chart[E]"], ["update[]", "point"]]);
eq("a graph that comes with its answer told shows it", hold({ say: "They meet at the equilibrium.", commands: [{ ...mk }] }), [["add_chart"]]);
eq("a shift hides the new meeting point only", hold({ say: "They meet here.", commands: [{ ...mk }] }, { say: "A heatwave hits, so demand jumps to the right.", commands: [{ op: "add_to", id: "mk", demand2: "80-2q" }] }, { say: "Follow it up to the new meeting point.", commands: [] }), [["add_chart"], ["add_to[E2]"], ["update[]"]]);
eq("a silent graph hides nothing", hold({ say: "", commands: [{ ...mk }] }), [["add_chart"]]);
console.log(bad ? bad + " FAILED" : "all passed"); process.exit(bad ? 1 : 0);
