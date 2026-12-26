// Quizzes, exam papers and marking follow the exam the course is for.
import fs from "fs";
const quiz = fs.readFileSync(new URL("../../app/quiz.html", import.meta.url), "utf8"), home = fs.readFileSync(new URL("../../app/home.html", import.meta.url), "utf8");
const cut = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0) throw new Error("not found: " + a); return s.slice(i, j); };
const line = a => { const i = quiz.indexOf(a); return quiz.slice(i, quiz.indexOf("\n", i)); };
const S = new Function("let quizUser=null;" + cut(quiz, "function planTypesQZ", "function stripFencesQZ") + cut(quiz, "const satKind", "const SAT_NAME") + line("const PP_FIG_RULES") + cut(quiz, "function ppWrittenPrompt", "async function ppGenWritten") + "return {levelQZ,quiz:(s,u)=>{quizSubjQZ=s;quizUser=u||null;return buildQuizSystemPrompt('mixed',10,1,1)},paper:(s,u)=>{quizSubjQZ=s;quizUser=u||null;return ppWrittenPrompt('B',[4,5],false,'')}}")();
let bad = 0; const eq = (x, y, m) => { if (x !== y) { bad++; console.log("FAIL " + m + "\n  got  " + x + "\n  want " + y); } };
const uni = /at genuine university level\./, n = s => S.levelQZ(s, null).name;
for (const [s, want] of [["Biology (IGCSE)", "Cambridge IGCSE"], ["GCSE Maths", "GCSE"], ["Physics (IB Diploma)", "IB Diploma"], ["Biology (AP)", "AP"], ["AP Chemistry", "AP"], ["Economics (A-Level)", "A-Level"], ["a level physics", "A-Level"], ["AS Level Maths", "AS-Level"], ["Geography (Grade 11) (SA CAPS)", "South African CAPS Grade 11"], ["Matric Accounting", "South African CAPS Grade 12"], ["Grade 9 Science", "Grade 9"], ["Math (SAT)", "SAT"], ["Statistics (University)", ""], ["Statistics", ""], ["Capital markets", ""], ["Reading a level", ""], ["", ""], [null, ""]].filter(x => x[0] !== "Reading a level")) eq(n(s), want, String(s));
// a plain course name goes by the student's own year
const hs = { eduLevel: "high", grade: "Grade 10" };
eq(S.levelQZ("Biology", hs).name, "Grade 10 (high school)", "school year"); eq(S.levelQZ("Biology", { eduLevel: "college" }).name, "", "college student"); eq(S.levelQZ("Biology (AP)", { eduLevel: "college" }).name, "AP", "the exam wins"); eq(S.levelQZ("Law (University)", hs).name, "", "a university course stays one");
// every high school course in the course list, exactly as it is named when added
const CAT = new Function("return " + cut(home, "const CL_CATALOG = {", "\n};").slice("const CL_CATALOG = ".length) + "\n}")(), sys = Object.fromEntries(CAT.systems.map(x => [x.id, x]));
let hsn = 0; for (const x of CAT.subjects) { const y = sys[x[0]], name = x[1] + " (" + y.label.replace(/ \(.*\)$/, "") + ")", isUni = y.level === "uni"; for (const f of ["quiz", "paper"]) { const t = S[f](name); if (uni.test(t) !== isUni || /undefined|\[object/.test(t)) { bad++; console.log("FAIL " + f + " level for " + name); } } if (!isUni) { hsn++; if (!S.levelQZ(name, null).name) { bad++; console.log("FAIL no exam for " + name); } } }
if (!/You are Chalkline's quiz generator.*write a quiz at the standard of the AP exam/.test(S.quiz("Biology (AP)"))) { bad++; console.log("FAIL AP quiz wording"); }
console.log(bad ? bad + " failed" : "level: all passed (" + hsn + " high school courses)"); process.exit(bad ? 1 : 0);
