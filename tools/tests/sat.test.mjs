// The SAT courses and the SAT practice test: the shape of the test, typed answers, and which questions are thrown away.
import fs from "fs";
const quiz = fs.readFileSync(new URL("../../app/quiz.html", import.meta.url), "utf8"), home = fs.readFileSync(new URL("../../app/home.html", import.meta.url), "utf8"), shell = fs.readFileSync(new URL("../../index.html", import.meta.url), "utf8");
const cut = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0) throw new Error("not found: " + a); return s.slice(i, j); };
let bad = 0; const eq = (x, y, m) => { x = JSON.stringify(x); y = JSON.stringify(y); if (x !== y) { bad++; console.log("FAIL " + m + "\n  got  " + x + "\n  want " + y); } };
const reply = { v: "" };
const S = new Function("REPLY", cut(quiz, "function stripFencesQZ", "function cfetch") + cut(quiz, "function shuffleOptionsQZ", "/* ---- fill-in") + "const ppE=String;async function callQuizAI(sys,user){return REPLY.f(sys,user)}" + cut(quiz, "const satKind", "let PP = null") + cut(quiz, "function ppCleanFig", "function ppTicks") + "function ppFigText(){return ''} function ppSanSVG(x){return x}" + "return {satKind,SAT_PLAN,SAT_DOMS,satPlanOf,satClean,satNum,satRight,satNorm,satPaper}")(reply);
const sum = a => a.flat().reduce((x, y) => x + y, 0);
// the real shape: 22 questions in 35 minutes, 27 in 32, twice each
eq([S.satKind("Math (SAT)"), S.satKind("Reading and Writing (SAT)"), S.satKind("Mathematics (IGCSE)"), S.satKind("SATire"), S.satKind(null)], ["math", "rw", null, null, null], "kind");
eq(Object.values(S.SAT_PLAN).map(p => Object.values(p).map(x => [x.min, sum(x.mods)])), [[[16, 10], [35, 22], [70, 44]], [[14, 12], [32, 27], [64, 54]]], "plans");
const m = shell.match(/t:\[14, 32, 64\], n:\[12, 27, 54\][^}]*\} : \{ t:\[16, 35, 70\], n:\[10, 22, 44\]/); eq(!!m, true, "the set-up box shows the same lengths");
eq([S.satPlanOf("math", 30, true).key, S.satPlanOf("math", 60).key, S.satPlanOf("rw", 90).key, S.satPlanOf("rw", 14).key], ["mini", "module", "full", "mini"], "lengths");
// typed answers
for (const [t, a, ok] of [["3", ["3"], 1], ["3.0", ["3"], 1], ["6/4", ["3/2"], 1], ["1.5", ["3/2"], 1], ["2/3", ["2/3"], 1], [".6666", ["2/3"], 1], [".6667", ["2/3"], 1], ["0.666", ["2/3"], 1], ["0.667", ["2/3"], 1], ["0.67", ["2/3"], 0], [".66", ["2/3"], 0], ["-.6667", ["-2/3"], 1], [".6667", ["-2/3"], 0], ["-1/3", ["-1/3"], 1], ["-5", ["4", "-5"], 1], ["", ["0"], 0], ["0", ["0"], 1], ["1/0", ["0"], 0], ["/", ["1"], 0], ["1500", ["1,500"], 1], ["3.141", ["22/7"], 0], ["3.142", ["22/7"], 1]]) eq(S.satRight(t, a), !!ok, "typed " + t + " for " + a);
eq([S.satClean("−12345678"), S.satClean("3 1/2x"), S.satClean("1,5"), S.satClean("5-")], ["-12345", "31/2", "1.5", "5"], "typing");
// questions that cannot be used are dropped
const mc = { type: "mc", level: 2, question: "What is x?", options: ["9", "3", "12", "6"], correctIndex: 1, explanation: "Because." };
eq((q => [q.options, q.correctIndex])(S.satNorm(mc, "math", "Algebra")), [["3", "6", "9", "12"], 0], "numbers in order");
eq((q => q.answers)(S.satNorm({ type: "num", question: "x?", answers: ["\\(\\frac{7}{3}\\)"] }, "math", "Algebra")), ["7/3"], "fraction answer");
for (const [q, k, why] of [[{ ...mc, options: ["1", "1", "2", "3"] }, "math", "same options"], [{ ...mc, correctIndex: 4 }, "math", "no key"], [{ ...mc, question: "What does the graph above show?" }, "math", "missing graph"], [mc, "rw", "no passage"], [{ type: "num", question: "x?", answers: ["1234567"] }, "math", "too long to type"], [{ type: "num", question: "x?", answers: ["x+1"] }, "math", "not a number"]]) eq(S.satNorm(q, k, "D"), null, why);
// a whole module, with a made-up writer: right count, right order, disagreements left out
let c = 0; reply.f = async (sys, user) => {
  if (/checking a test/.test(sys)) return JSON.stringify({ answers: user.split("\n\n").map((t, i) => ({ n: i + 1, answer: /BADKEY/.test(t) ? "NONE" : /no options/.test(t) ? "7" : "ABCD"[t.split("\n").slice(1).findIndex(o => /right/.test(o))] })) });
  const n = +/exactly (\d+) question/.exec(sys)[1], ty = +(/Exactly (\d+) of them/.exec(sys) || [0, 0])[1], rw = /"passage"/.test(sys);
  return "```json\n" + JSON.stringify({ questions: Array.from({ length: n }, (_, i) => { c++; return i < ty ? { type: "num", level: 1 + c % 3, question: "Number " + c, answers: ["7"] } : { type: "mc", level: 1 + c % 3, passage: rw ? "Passage number " + c + " about a quiet harbor town and the people who work there every day." : undefined, question: (c % 9 === 0 && !rw ? "BADKEY " : "") + "Question " + c, options: ["right " + c, "b" + c, "c" + c, "d" + c], correctIndex: 0 }; }) }) + "\n```";
};
for (const [k, min] of [["math", 35], ["math", 70], ["rw", 32], ["rw", 64], ["math", 16]]) {
  const plan = S.satPlanOf(k, min), secs = await S.satPaper(k, plan, { diff: "medium", topic: "" }, true, "Write."), qs = secs.flatMap(s => s.questions);
  if (k === "rw") eq(qs.length, sum(plan.mods), k + " " + min + " count"); else if (qs.length < sum(plan.mods) - 2) { bad++; console.log("FAIL too few", k, min, qs.length); }
  eq(qs.some(q => /BADKEY/.test(q.q)), false, "questions with a doubtful answer are left out"); eq(qs.map(q => q.n), qs.map((_, i) => i + 1), "numbering");
  if (k === "math") { secs.forEach(s => eq(s.questions.map(q => q.level), s.questions.map(q => q.level).sort(), "easy to hard")); eq(qs.filter(q => q.kind === "n").length >= sum(plan.mods) * .2, true, "about a quarter typed"); }
  eq(qs.filter(q => q.kind === "mc").every(q => /^right/.test(q.options[q.correctIndex])), true, "key follows the shuffle");
}
const t = await S.satPaper("math", S.satPlanOf("math", 35), { diff: "hard", topic: "Circles" }, false, "Circles"); eq(t[0].questions.length >= 20, true, "one topic, a full module");
// the course list
const CAT = new Function("return " + cut(home, "const CL_CATALOG = {", "\n};").slice("const CL_CATALOG = ".length) + "\n}")(), sat = CAT.subjects.filter(x => x[0] === "sat"), n = x => x[3].reduce((a, ch) => a + ch.split("|")[1].split(";").length, 0);
eq(sat.map(x => [x[1], n(x), new RegExp("in " + n(x) + " short lessons").test(x[2]), !!x[4]]), [["Math", 28, true, true], ["Reading and Writing", 21, true, true]], "two courses, and the description counts them right");
console.log(bad ? bad + " failed" : "sat: all passed"); process.exit(bad ? 1 : 0);
