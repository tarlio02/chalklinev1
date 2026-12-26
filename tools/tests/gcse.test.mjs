// The GCSE courses: four subjects, no repeated lesson, tier marks written one way, the plan ends before the first paper, and the exam days fit the course.
import fs from "fs";
const home = fs.readFileSync(new URL("../../app/home.html", import.meta.url), "utf8");
const cut = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0) throw new Error("not found: " + a); return s.slice(i, j); };
const CAT = new Function("return " + cut(home, "const CL_CATALOG = {", "\n};").slice("const CL_CATALOG = ".length) + "\n}")();
const daysFor = new Function(cut(home, "const EXAM_DAYS = (", "/* SPACING THE LESSONS") + "return examDaysFor")(), days = c => daysFor(c).map(d => d[0]);
let bad = 0; const no = m => { bad++; console.log("FAIL " + m); };
const g = CAT.subjects.filter(x => x[0] === "gcse"); if (g.map(x => x[1]).join() !== "Maths,Biology,Chemistry,Physics") no("subjects");
for (const [, name, desc, chs, how] of g) {
  const t = chs.flatMap(c => c.split("|")[1].split(";")), dup = t.filter((x, i) => t.indexOf(x) !== i); if (dup.length) no(name + " repeats " + dup);
  if (!how || !desc.startsWith("GCSE " + name)) no(name + " notes"); if (t.some(x => !x.trim() || x !== x.trim())) no(name + " empty lesson");
  t.filter(x => /\(/.test(x)).forEach(x => { if (!/ \((Higher|Triple|Triple, Higher)\)$/.test(x)) no("tier mark: " + x); }); if (name === "Maths" && t.some(x => /Triple/.test(x))) no("Maths has no Triple");
  const d = days(name + " (GCSE)"); if (d.length !== (name === "Maths" ? 3 : 2)) no("exam days for " + name);
  let day = new Date("2027-01-11T12:00:00"), left = t.length + Math.ceil(t.length / 4) + 1; while (left) { if (day.getDay() % 6) left--; if (left) day.setDate(day.getDate() + 1); }   // one lesson each weekday from 11 January
  if (day.toISOString().slice(0, 10) >= d[0]) no(name + " plan ends " + day.toISOString().slice(0, 10) + ", after the first paper");
  d.concat(days("Math (SAT)")).forEach(x => { const w = new Date(x + "T12:00:00").getDay(); if (!w) no(x + " is a Sunday"); });
}
for (const [c, n] of [["GCSE Maths", 3], ["Math (SAT)", 3], ["Reading and Writing (SAT)", 3], ["Biology (IGCSE)", 0], ["Mathematics (IGCSE)", 0], ["Biology (AP)", 1], ["Physics (GCSE)", 2], ["History", 0]]) if (days(c).length !== n) no("days for " + c);
// AP and A-Level: every course in the list has its 2027 dates, in order and on a weekday; the rest have none
for (const x of CAT.subjects) { const sys = CAT.systems.find(y => y.id === x[0]).label, d = days(x[1] + " (" + sys + ")"), n = { ap: 1, alevel: x[1] === "Geography" || x[1] === "Computer Science" ? 2 : 3, gcse: x[1] === "Maths" ? 3 : 2, sat: 3 }[x[0]] || 0;
  if (d.length !== n || d.some((y, i) => i && y <= d[i - 1])) no("exam days for " + x[1] + " (" + sys + "): " + d); if (x[0] !== "sat" && d.some(y => new Date(y + "T12:00:00").getDay() % 6 === 0)) no("weekend exam " + x[1]); }
for (const [c, n] of [["AP Biology", 1], ["A level Further Maths", 0], ["AS Level Maths", 0], ["Statistics (University)", 0], ["AP Calculus BC", 0], ["A-Level Maths", 3]]) if (days(c).length !== n) no("days for " + c);
console.log(bad ? bad + " failed" : "gcse: all passed"); process.exit(bad ? 1 : 0);
