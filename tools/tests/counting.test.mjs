// Counting sign-ups, first lessons and upgrades: once per account, new accounts only, free plans never, and nothing personal sent.
import fs from "fs";
const h = fs.readFileSync(new URL("../../index.html", import.meta.url), "utf8"), priv = fs.readFileSync(new URL("../../privacy/index.html", import.meta.url), "utf8");
const a = h.indexOf("function clCount("), b = h.indexOf("// Called whenever the plan may have changed", a); if (a < 0 || b < a) throw new Error("counting code not found");
const ev = [], mem = {}, ls = { getItem: k => k in mem ? mem[k] : null, setItem: (k, v) => { mem[k] = String(v); }, removeItem: k => { delete mem[k]; } };
const S = new Function("gtag", "localStorage", "scheduleSync", "let shellUser=null;" + h.slice(a, b) + "return {clCountSignUp,clCountLesson,clCountCheckout,clCountUpgrade,as:s=>{shellUser=s?{sub:s,email:'x@y.z',name:'N'}:null}}")((t, n, p) => ev.push([n, p]), ls, () => {});
let bad = 0; const want = (m, w) => { const g = JSON.stringify(ev.splice(0)); if (g !== JSON.stringify(w)) { bad++; console.log("FAIL " + m + "\n  got  " + g + "\n  want " + JSON.stringify(w)); } };
const now = Date.now(), iso = d => new Date(now - d).toISOString();
S.as("old"); S.clCountSignUp({ id: "1", created_at: iso(9e8), last_sign_in_at: iso(0) }, "google", "old"); want("an old account signing in", []);
S.clCountLesson("start"); S.clCountLesson("done"); want("an old account's lesson", []);
S.as("new"); const u = { id: "2", email: "x@y.z", created_at: iso(900), last_sign_in_at: iso(0) }; S.clCountSignUp(u, "google", "new"); S.clCountSignUp(u, "google", "new"); want("a new Google account, once", [["sign_up", { method: "google" }]]);
S.clCountLesson("start"); S.clCountLesson("start"); S.clCountLesson("nonsense"); want("first lesson started, once", [["first_lesson_start", {}]]);
S.clCountLesson("done"); S.clCountLesson("done"); want("first lesson finished, once", [["first_lesson_done", {}]]);
S.as("mail"); S.clCountSignUp({ id: "3", created_at: iso(3e6) }, "email", "mail"); want("email confirmed later", [["sign_up", { method: "email" }]]);
S.clCountLesson("done"); want("finished counts the start too", [["first_lesson_start", {}], ["first_lesson_done", {}]]);
S.clCountUpgrade("max", false); want("a plan with no checkout here", []);
S.clCountCheckout("pro", "monthly"); want("checkout opened", [["checkout_start", { plan: "pro", billing: "monthly" }]]);
S.clCountUpgrade("free", false); want("not paid yet", []); S.as("new"); S.clCountUpgrade("pro", false); want("someone else on this browser", []);
S.as("mail"); S.clCountUpgrade("pro", false); S.clCountUpgrade("pro", false); want("paid, once", [["upgrade", { plan: "pro", billing: "monthly" }]]);
S.clCountCheckout("max", "yearly"); ev.length = 0; S.clCountUpgrade("max", true); S.clCountUpgrade("max", false); want("a free tester plan", []);
S.as(null); S.clCountLesson("start"); want("signed out", []);
const text = s => s.slice(s.indexOf("<strong>Analytics and cookies.</strong>")).split("</p>")[0]; if (text(h) !== text(priv) || !/an account was created/.test(text(priv))) { bad++; console.log("FAIL the two privacy pages differ"); }
if (!/review\|usage\|first\):/.test(h)) { bad++; console.log("FAIL the mark does not travel with the account"); }
console.log(bad ? bad + " failed" : "counting: all passed"); process.exit(bad ? 1 : 0);
