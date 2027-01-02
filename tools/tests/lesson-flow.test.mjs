// Checks the lesson controller (app/lesson-flow.js): the order of a lesson, the re-check that mastery needs, and that no student can get stuck.
//   node tools/tests/lesson-flow.test.mjs
import { createRequire } from "node:module";
const F = createRequire(import.meta.url)("../../app/lesson-flow.js");
let bad = 0; const eq = (n, got, want) => { const ok = JSON.stringify(got) === JSON.stringify(want); if (!ok) bad++; console.log((ok ? "  ok   " : "  FAIL ") + n + (ok ? "" : "\n     got  " + JSON.stringify(got) + "\n     want " + JSON.stringify(want))); };
const lesson = (...n) => ({ id: "l1", title: "T", objectives: n.map((_, i) => ({ id: "o" + (i + 1), text: "Objective " + (i + 1) })), subtopics: Object.fromEntries(n.map((k, i) => ["o" + (i + 1), Array.from({ length: k }, (_, j) => "P" + (i + 1) + (j + 1))])), blueprint: {}, covered: [], taughtN: {}, outlined: false });
const Q = (q) => ({ steps: [{ say: q || "What is it?" }], checkQuestion: q || "What is it?" }), V = (v) => ({ steps: [{ say: "ok" }], verdict: v });
const label = (m) => m.do + (m.key ? " " + m.key : "");
// plays a lesson: student(move) gives "right", "wrong", "none" or "skip"
function play(l, student, card = false, max = 600) {
  const log = []; let q = "Start lesson: T", auto = false;
  for (let i = 0; i < max; i++) {
    const m = F.read(l, q, auto); log.push(label(m)); const txt = F.text(l, m); if (!/THIS TURN: \S/.test(txt) || /undefined|null/.test(txt)) throw new Error("bad text: " + txt);
    let plan = Q(); if (m.do === "answer") plan = V(student.last); else if (/^(notes|recap|marked|outline)$/.test(m.do)) plan = { steps: [{ say: "Done." }] };
    const go = F.after(l, m, JSON.parse(JSON.stringify(plan)), auto);
    if (F.finished(l)) return log; if (go) { q = "Continue: x"; auto = true; continue; } auto = false;
    if (m.do === "outline") { q = "yes"; continue; }
    const s = student(m, l); student.last = s;
    q = s === "skip" ? "Let's continue to the next part." : card && s !== "none" ? "My quiz answer: 4 (the card checked it: " + (s === "right" ? "RIGHT first try. Now SHOW ME THE WORKING: x)" : "WRONG after 2 tries; it has now shown the right answer: 5)") : "my message";
  }
  return log.concat("STUCK");
}
let l = lesson(3, 2), log = play(l, () => "right", true);
eq("a perfect student: every part taught once, and re-checked later", log, ["outline", "teach o1#0", "marked o1#0", "teach o1#1", "marked o1#1", "teach o1#2", "marked o1#2", "notes", "recheck o1#0", "teach o2#0", "marked o2#0", "recheck o1#1", "teach o2#1", "marked o2#1", "notes", "recheck o1#2", "recheck o2#0", "recheck o2#1", "recap"]);
eq("...and the lesson is complete, with nothing weak", [l.covered, F.weak(l), l.checking], [["o1", "o2"], [], null]);
l = lesson(3); F.read(l, "Start lesson: T"); F.after(l, { do: "outline" }, {}); F.after(l, F.read(l, "yes"), Q()); F.read(l, "My quiz answer: 4 (the card checked it: RIGHT first try)");
eq("one right answer no longer finishes a part", [l.covered, l.flow.p["o1#0"].s, l.flow.p["o1#0"].r], [[], 1, 1]);
l = lesson(1); log = play(l, () => "right"); eq("a one-part lesson still gets its second question", log.filter((x) => /teach|recheck/.test(x)), ["teach o1#0", "recheck o1#0"]);
const count = (a, x) => a.filter((y) => y === x).length;
l = lesson(3); let missed = 0; log = play(l, (m) => (m.do === "recheck" && m.key === "o1#0" && !missed++ ? "wrong" : "right")); eq("a missed re-check comes round again, once", [count(log, "recheck o1#0"), F.weak(l)], [2, []]);
l = lesson(3); log = play(l, (m) => (m.key === "o1#1" && m.do !== "teach" ? "wrong" : "right")); eq("two missed re-checks: let through, and named as weak", [count(log, "recheck o1#1"), F.weak(l), l.covered], [2, ["P12"], ["o1"]]);
l = lesson(2); log = play(l, () => "skip"); eq("a student who skips everything still reaches the end, and every part is weak", [log.at(-1), F.weak(l)], ["recap", ["P11", "P12"]]);
// spoken answers: three steps, then it moves on
l = lesson(2); F.after(l, F.read(l, "Start lesson: T"), {}); F.after(l, F.read(l, "yes"), Q("Q1?")); const t = [];
for (let i = 0; i < 3; i++) { const m = F.read(l, "is it 3?"); t.push(/SAME question/.test(F.text(l, m)), /NEW, easier/.test(F.text(l, m)), /two or three sentences/.test(F.text(l, m))); t.push(F.after(l, m, Object.assign(V("wrong"), { checkQuestion: i ? "Q2?" : "Q1?" }))); }
eq("wrong three times: hint, then re-teach, then the answer", t, [true, false, false, false, false, true, false, false, false, false, true, true]);
eq("...and that part now needs two right answers later", [l.flow.p["o1#0"].r, l.flow.p["o1#0"].s], [0, 1]);
l = lesson(2); F.after(l, F.read(l, "Start lesson: T"), {}); F.after(l, F.read(l, "yes"), Q("Q1?"));
for (const msg of ["why though?", "I didn't understand that part. Please explain it a different way", "Tapped: Explain like I'm 5"]) { F.after(l, F.read(l, msg), V("none")); } eq("a question of their own is never marked", [l.checkQ, l.flow.ask.tries], ["Q1?", 0]);
eq("a card still waiting is sent back to, not marked", [F.read(l, "My quiz answer: 3 (the card checked it: WRONG, and I have used my tries for now. The card is NOT showing the answer, so ...)").do, l.checkQ], ["card", "Q1?"]);
F.read(l, "My quiz answer: 4 (the card checked it: RIGHT first try)"); eq("right after that help counts for the first check", [l.flow.p["o1#0"].r, l.checking], [1, null]);
// skip wording
const skips = ["next", "Continue", "ok next", "let's continue ▶", "Tapped: Let's continue ▶", "skip this question", "move on to the next part", "Let's continue to the next part."], not = ["the next term is 5", "continue the pattern: 8, 16", "is it next to the nucleus?", "go on, I think it's 4", "ok", "yes"];
const fresh = () => { const x = lesson(2); F.after(x, F.read(x, "Start lesson: T"), {}); F.after(x, F.read(x, "yes"), Q()); return x; };
eq("continue and skip are not answers", skips.map((m) => F.read(fresh(), m).pre), skips.map(() => "skip")); eq("...but real answers are not taken for a skip", not.map((m) => F.read(fresh(), m).do), not.map(() => "answer"));
// asking something else when a part was due
l = lesson(2); F.after(l, F.read(l, "Start lesson: T"), {}); let m = F.read(l, "will this be in the exam?"); eq("a question before a part: answered first, the part still waits", [F.after(l, m, { move: "none", steps: [{ say: "Yes. Ready?" }] }), l.flow.ask, label(F.next(l))], [false, null, "teach o1#0"]);
// a big part
l = lesson(1); F.after(l, F.read(l, "Start lesson: T"), {}); F.after(l, F.read(l, "yes"), Object.assign(Q(), { more: true })); F.after(l, F.read(l, "4"), V("right")); eq("a big part carries on over several turns", [label(F.next(l)), /turn 2/.test(F.text(l, F.next(l)))], ["teach o1#0", true]);
for (let i = 0; i < 2; i++) { F.after(l, F.read(l, "ok", true), Object.assign(Q(), { more: true }), true); F.after(l, F.read(l, "4"), V("right")); } eq("...but never more than three", l.flow.p["o1#0"].s, 1);
// lessons begun before this file, and ticks on the plan page
l = Object.assign(lesson(3, 2), { outlined: true, covered: ["o1"], taughtN: { o1: 3, o2: 1 }, checking: "o2", checkQ: "Old question?" }); m = F.read(l, "4"); eq("an old lesson carries on where it was", [label(m), l.covered, /Old question/.test(F.text(l, m))], ["answer o2#0", ["o1"], true]);
l = Object.assign(lesson(2, 1), { outlined: true, covered: ["o1", "o2"], status: "done" }); eq("a finished old lesson stays finished", [F.read(l, "hello").do, l.covered.length], ["free", 2]);
l.covered = ["o2"]; eq("a tick taken off on the plan page brings the objective back", label(F.read(l, "yes")), "teach o1#0"); l.covered = ["o1", "o2"]; eq("...and put back, it is done", F.read(l, "yes").do, "free");
// the maths box
l = fresh(); F.box(l, true, true); eq("the maths box counts a right answer", [l.flow.p["o1#0"].r, l.checking], [1, null]); l = fresh(); F.box(l, false, false); eq("...and a shown answer does not", l.flow.p["o1#0"].r, 0); F.box(l, true, true); eq("...and nothing happens with no question open", l.flow.p["o1#0"].r, 0);
// revision
const rev = () => ({ type: "revision", objectives: ["A", "B", "C"].map((x) => ({ id: x, text: x })), covered: [] });
l = rev(); log = []; m = F.read(l, "Start lesson: R"); log.push(label(m)); F.after(l, m, Q()); for (let i = 0; i < 40 && !F.finished(l); i++) { m = F.read(l, "ans"); const go = F.after(l, m, Object.assign(Q("next?"), { verdict: "right" })); log.push(l.checking); if (go) { m = F.read(l, "Continue: x", true); log.push(m.do); F.after(l, m, {}, true); } }
eq("revision: two right answers on each, never twice in a row", log, ["ask A#0", "B", "C", "A", "B", "C", null, "recap"]);
// any student at all
let worst = 0, n = 0, seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
for (let k = 0; k < 20000; k++) {
  const sh = Array.from({ length: 1 + Math.floor(rnd() * 4) }, () => 1 + Math.floor(rnd() * 5)), L = rnd() < .15 ? rev() : lesson(...sh), pr = rnd(), ps = rnd() * .3, none = rnd() * .4, asked = {}; let notes = 0;
  const lg = play(L, (mv) => { const r = rnd(); return r < none && mv.do !== "x" ? "none" : rnd() < ps ? "skip" : rnd() < pr ? "right" : "wrong"; }, rnd() < .5, 1500);
  lg.forEach((x, i) => { if (/^recheck/.test(x)) { const key = x.slice(8), prev = lg.slice(0, i).filter((y) => /^(teach|recheck)/.test(y)); asked[key] = 1; if (prev.at(-1).endsWith(key) && F.parts(L).length > 2 && L.type !== "revision" && prev.length > 4 && lg.slice(i).some((y) => /^teach/.test(y))) notes++; } });
  const P = L.flow.p, done = F.parts(L).every((p) => P[p.key].s === 2 && (P[p.key].r >= 2 || P[p.key].weak)); if (lg.at(-1) !== "recap" || !done || notes || (L.type !== "revision" && F.parts(L).some((p) => !asked[p.key]))) { bad++; if (bad < 4) console.log("  FAIL any student", sh, lg.slice(-5), done, notes); } worst = Math.max(worst, lg.length); n++;
}
console.log("  ok   " + n + " random students: every part re-checked, all finished (longest: " + worst + " turns)");
console.log(bad ? bad + " FAILED" : "all passed"); process.exit(bad ? 1 : 0);
