// Checks the "Emma is down" emails against a pretend DeepInfra, Supabase and Resend.   node tools/tests/alerts.test.mjs
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os"; import { join } from "node:path"; import { pathToFileURL } from "node:url";
const src = process.argv[2] || new URL("../../worker.js", import.meta.url).pathname;
const tmp = join(mkdtempSync(join(tmpdir(), "cl-")), "w.mjs"); writeFileSync(tmp, readFileSync(src)); let load = 0, worker;
const fresh = async () => { worker = (await import(pathToFileURL(tmp) + "?" + (++load))).default; };
let kv, mail, sent, text, voice, mailOk, probes; const J = (o, s = 200) => new Response(JSON.stringify(o), { status: s }), ids = new Set();
globalThis.fetch = async (url, o = {}) => { const u = new URL(url), m = o.method || "GET", k = (u.searchParams.get("k") || "").replace(/^eq\./, "");
  if (u.hostname === "api.resend.com") { sent++; if (!mailOk) return J({ message: "no" }, 500); const id = o.headers["Idempotency-Key"]; if (ids.has(id)) return J({ name: "invalid_idempotent_request" }, 409); ids.add(id); mail.push(JSON.parse(o.body)); return J({ id: "1" }); }
  if (u.hostname === "api.deepinfra.com") { probes++; const f = /Kokoro/.test(u.pathname) ? voice : text; if (f === "dead") throw new Error("connect"); return f ? J({ detail: f[1] }, f[0]) : J({ choices: [{ message: { content: "ok" } }], audio: "AAAA" }); }
  if (u.pathname === "/auth/v1/user") return J({ id: "00000001-1111-4222-8333-444444444444", email: "s@x.com", email_confirmed_at: "2026-01-01", user_metadata: {}, identities: [{ provider: "google", id: "111111111111111111111", identity_data: { sub: "111111111111111111111" } }] });
  if (u.pathname.endsWith("/chalkline_kv")) { if (m === "GET") { const v = kv.get(k); return J(v === undefined ? [] : [{ v, expires_at: null }]); } if (m === "POST") { for (const r of JSON.parse(o.body)) kv.set(r.k, r.v); return new Response(null, { status: 201 }); } kv.delete(k); return new Response(null, { status: 204 }); }
  return J([]); };
const env = { DEEPINFRA_API_KEY: "secret-key", SUPABASE_SERVICE_ROLE_KEY: "k", RESEND_API_KEY: "r", EMAIL_FROM: "Chalkline<hello@x.com>", OWNER_ACCOUNTS: "Me@x.com, 12345", ENFORCE_AUTH: "on" };
const real = Date.now; let shift = 0; Date.now = () => real() + shift; const min = 60000, hour = 60 * min;
const reset = async () => { kv = new Map(); mail = []; ids.clear(); sent = 0; probes = 0; text = voice = null; mailOk = true; await fresh(); };
const cron = async () => { const p = []; worker.scheduled({}, env, { waitUntil: (x) => p.push(x) }); await Promise.all(p); };
let n = 0; const lesson = async () => { const p = []; const r = await worker.fetch(new Request("https://w.test/deepinfra", { method: "POST", headers: { Origin: "https://chalklinestudy.com", "Content-Type": "application/json", Authorization: "Bearer a.b." + (++n) }, body: JSON.stringify({ purpose: "tutor", messages: [{ role: "user", content: "hi" }] }) }), env, { waitUntil: (x) => p.push(x) }); const d = await r.json(); await Promise.all(p); return { s: r.status, d }; };
let bad = 0; const check = (name, ok, got) => { if (!ok) bad++; console.log((ok ? "  ok   " : "  FAIL ") + name + (ok ? "" : "   got " + JSON.stringify(got))); };
await reset(); await cron(); check("all well: no email, nothing stored", !sent && !kv.has("alert::ai") && probes === 2, [sent, probes]);
text = voice = [402, "Payment required: top up <b>now</b>"]; await cron(); check("no credit, no student online: emailed by the hourly check", mail.length === 1 && /needs credit/.test(mail[0].subject) && /Billing/.test(mail[0].text), mail);
check("only to the owner's address", JSON.stringify(mail[0].to) === '["Me@x.com"]', mail[0].to); check("no key in it, and nothing in it can run", !JSON.stringify(mail).includes("secret-key") && !/<b>now/.test(mail[0].html) && /href="https:\/\/deepinfra.com\/dash"/.test(mail[0].html), mail[0].html);
for (let i = 0; i < 22; i++) { shift += hour; await cron(); } check("no second email the same day", mail.length === 1, mail.length); shift += 3 * hour; await cron(); check("a reminder after 24 hours", mail.length === 2, mail.length);
text = voice = null; await cron(); check("an email when it works again", mail.length === 3 && /working again/.test(mail[2].subject), mail[2]); await cron(); check("...once", mail.length === 3 && !kv.has("alert::ai"), mail.length);
await reset(); text = voice = [402, "Payment required"]; let r = await lesson(); check("a student's failed lesson reports it at once", r.s === 503 && mail.length === 1, [r, mail]); await lesson(); await lesson(); check("...and more failures don't add emails or test calls", mail.length === 1 && probes <= 6, [mail.length, probes]);
await reset(); text = [500, "oops"]; await cron(); check("a short hiccup: no email", !mail.length, mail); text = null; await cron(); check("...or 'working again'", !mail.length && !kv.has("alert::ai"), mail);
text = [503, "overloaded"]; await cron(); shift += 11 * min; await cron(); check("still failing after 10 minutes: emailed", mail.length === 1 && /isn't answering/.test(mail[0].subject), mail); text = [402, "Payment required"]; shift += hour; await cron(); check("...and again when it turns out to be credit", mail.length === 2 && /credit/.test(mail[1].subject), mail);
await reset(); voice = [401, "bad key"]; await cron(); check("only the voice, key refused", mail.length === 1 && /refuses the key/.test(mail[0].subject) && /voice has stopped/.test(mail[0].text), mail);
await reset(); text = voice = "dead"; await cron(); shift += 11 * min; await cron(); check("no answer at all", mail.length === 1, mail);
await reset(); text = voice = [402, "x"]; mailOk = false; await cron(); mailOk = true; shift += hour; await cron(); check("an email that couldn't be sent is tried again", mail.length === 1, mail.length);
await reset(); text = voice = [402, "x"]; await Promise.all([cron(), cron(), cron()]); check("checks at the same moment: one email", mail.length === 1, mail.length);
await reset(); delete env.RESEND_API_KEY; text = [402, "x"]; await cron(); r = await lesson(); check("email not set up: nothing breaks", r.s === 503 && !sent, r);
console.log(bad ? bad + " FAILED" : "all passed"); process.exit(bad ? 1 : 0);
