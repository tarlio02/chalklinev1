// Checks the tutor's pointer and highlighter instructions (POINTER_MOVE, HIGHLIGHT_REGION ...): how they are read, checked and turned into
// the board's own commands. The code under test is taken straight out of the whiteboard page.
//   node tools/tests/teaching.test.mjs
import { readFileSync } from "node:fs";
const page = readFileSync(new URL("../../app/whiteboard.html", import.meta.url), "utf8");
const a = page.indexOf("/* ===== TEACHING INSTRUCTIONS:"), b = page.indexOf("function op(c,S,ch,del,tc)", a);
if (a < 0 || b < 0) { console.error("the teaching instructions block was not found in app/whiteboard.html"); process.exit(1); }
const make = new Function("normP", "plotMeta", "gS", page.slice(a, b) + "\nreturn {teachCmd,teachPlan,teachOpts,regionBox,nearId,CTL_OPS};");
const M = { K: 2, oy: 10, L0: 0, R0: 100, T0: 0, B0: 50, x0: 0, x1: 10, ymin: 0, ymax: 5, mx: (x) => x * 10, my: (y) => 50 - y * 10 };
const T = make((s) => String(s == null ? "" : s).toLowerCase().replace(/[^a-z0-9]+/g, ""), (s) => (s.plot ? M : null), (m, x, y) => [m.mx(x) * m.K, (m.my(y) + m.oy) * m.K]);
let bad = 0; const eq = (n, got, want) => { const ok = JSON.stringify(got) === JSON.stringify(want); if (!ok) bad++; console.log((ok ? "  ok   " : "  FAIL ") + n + (ok ? "" : "   got " + JSON.stringify(got) + " want " + JSON.stringify(want))); };
const c = (o) => T.teachCmd(o), pick = (o, ...k) => Object.fromEntries(k.map((q) => [q, o[q]]));
eq("POINTER_MOVE with a dotted target", pick(c({ op: "POINTER_MOVE", target: "eq1.numerator", at: "the top" }), "op", "id", "part", "trace", "at"), { op: "point", id: "eq1", part: "numerator", trace: false, at: "the top" });
eq("a target given as an object", pick(c({ op: "pointer_focus", target: { id: "tb", part: "r1c2" } }), "op", "id", "part", "focus"), { op: "point", id: "tb", part: "r1c2", focus: true });
eq("target_id with its own part", pick(c({ op: "POINTER-TRACE", target_id: "pl", part: "curve 1" }), "op", "id", "part", "trace"), { op: "point", id: "pl", part: "curve 1", trace: true });
eq("action instead of op", pick(c({ action: "HIGHLIGHT_WORD", target: "tx", word: "steep" }), "op", "id", "part"), { op: "highlight", id: "tx", part: "steep" });
for (const [o, s] of [["HIGHLIGHT_REGION", "area"], ["HIGHLIGHT_UNDERLINE", "underline"], ["HIGHLIGHT_CIRCLE", "circle"]]) eq(o + " has its style", pick(c({ op: o, target: "x" }), "op", "style"), { op: "highlight", style: s });
for (const [o, s] of [["POINTER_PAUSE", "pointer_pause"], ["POINTER_HIDE", "pointer_hide"], ["HIGHLIGHT_CLEAR", "highlight_clear"]]) eq(o, [c({ op: o }).op, T.CTL_OPS.test(c({ op: o }).op)], [s, true]);
const own = { op: "add_text", id: "t", text: "hello", target: "keep" }; eq("the board's own commands are left exactly as they are", c({ ...own }), own);
eq("nonsense never throws", [null, 5, "x", {}, { op: null }, { op: "POINTER_MOVE", target: [] }].map((x) => { try { c(x); return 1; } catch (e) { return 0; } }), [1, 1, 1, 1, 1, 1]);
eq("a plan with holes in it", T.teachPlan({ steps: [null, { commands: null }, { commands: [null, { op: "POINTER_HIDE" }] }] }).steps[2].commands[1].op, "pointer_hide");
eq("seconds and milliseconds", [T.teachOpts({ duration: 1.5 }, {}).ms, T.teachOpts({ duration: 800 }, {}).ms, T.teachOpts({ duration_ms: 20 }, {}).ms, T.teachOpts({ duration: 9999999 }, {}).ms], [1500, 800, 20, 12000]);
eq("start in seconds, or milliseconds", [T.teachOpts({ start: 2.5 }, {}).sec, T.teachOpts({ start_ms: 2500 }, {}).sec, T.teachOpts({ start: "soon" }, {}).sec, T.teachOpts({ start: -4 }, {}).sec], [2.5, 2.5, null, null]);
eq("priority words and numbers", ["low", "normal", "high", 3, 9, "whatever", null].map((p) => T.teachOpts({ priority: p }, {}).pri), [0, 1, 2, 3, 3, 1, 1]);
eq("a piece's own option beats the command's", T.teachOpts({ priority: "low" }, { priority: "high" }).pri, 0);
eq("an unknown style falls back to the board's choice", T.teachOpts({ style: "sparkle" }, {}).sty, "");
eq("a graph region in the graph's own units", T.regionBox({ plot: 1, w: 200, h: 120 }, { gx: [2, 6], gy: [1, 3] }), { x1: 40, y1: 60, x2: 120, y2: 100 });
eq("...the wrong way round is put right, and it never leaves the graph", T.regionBox({ plot: 1, w: 200, h: 120 }, { gx: [6, -50] }), { x1: 0, y1: 20, x2: 120, y2: 120 });
eq("a region as fractions of an object", T.regionBox({ w: 200, h: 100 }, { fx: 0.5, fy: 0, fw: 0.9, fh: 0.5 }), { x1: 100, y1: 0, x2: 200, y2: 50 });
eq("an impossible region is refused", [T.regionBox({ w: 1, h: 1 }, { fx: "a" }), T.regionBox({ plot: 1 }, { gx: [3, 3], gy: [1, 1] }), T.regionBox({}, null)], [null, null, null]);
const S = new Map([["eq-1", 1], ["tb", 1], ["TB2", 1]]); eq("an id written a little differently", ["eq1", "EQ_1", "tb", "tb2", "nope"].map((x) => T.nearId(S, x)), ["eq-1", "eq-1", "tb", "TB2", "nope"]);
console.log(bad ? bad + " FAILED" : "all passed"); process.exit(bad ? 1 : 0);
