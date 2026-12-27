// Checks the worker's sign-in, storage, AI and delete-account rules against a pretend Supabase. Nothing real is contacted.
//   node tools/tests/worker.test.mjs [path/to/worker.js]
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os"; import { join } from "node:path"; import { pathToFileURL } from "node:url";
const src = process.argv[2] || new URL("../../worker.js", import.meta.url).pathname;
const tmp = join(mkdtempSync(join(tmpdir(), "cl-")), "w.mjs"); writeFileSync(tmp, readFileSync(src)); const worker = (await import(pathToFileURL(tmp))).default;
const G1 = "111111111111111111111", G2 = "222222222222222222222", U = (n) => "0000000" + n + "-1111-4222-8333-444444444444", T = "2026-12-01T00:00:00Z";
const google = (id, sub, meta = {}, more = []) => ({ id, email: "g@x.com", email_confirmed_at: T, user_metadata: { sub, ...meta }, identities: [{ provider: "google", id: sub, identity_data: { sub } }, ...more] });
const users = {
  g1: google(U(1), G1), g2: google(U(2), G2),
  evil: google(U(2), G2, { sub: G1, provider_id: G1 }),                                  // rewrote their own metadata to look like g1
  mail: { id: U(3), email: "m@x.com", email_confirmed_at: T, user_metadata: { sub: U(3), full_name: "M" }, identities: [{ provider: "email", id: U(3), identity_data: { sub: U(3) } }] },
  evilmail: { id: U(4), email: "e@x.com", email_confirmed_at: T, user_metadata: { sub: G1 }, identities: [{ provider: "email", id: U(4), identity_data: { sub: G1 } }] },
  own: { ...google(U(7), "777777777777777777777"), email: "own@x.com" }, fakeown: { id: U(8), email: "own@x.com", email_confirmed_at: null, user_metadata: {}, identities: [{ provider: "google", id: "888888888888888888888", identity_data: { sub: "888888888888888888888" } }] },
  unconfirmed: { id: U(5), email: "boss@x.com", email_confirmed_at: null, user_metadata: {}, identities: [{ provider: "email", id: U(5) }] },
  linked: google(U(6), "666666666666666666666", {}, [{ provider: "email", id: U(6) }]),
};
const revs = new Map(), rpcs = [];
let content, kv, ai, deletedUsers, push, aiFail = null;
const reset = () => { content = new Map([[G1 + "|session:a", "g1 lesson"], [G2 + "|session:b", "g2 lesson"], [U(6) + "|session:c", "from email days"]]); kv = new Map(); ai = []; deletedUsers = []; push = new Set([G1, U(3)]); };
const J = (o, s = 200) => new Response(JSON.stringify(o), { status: s });
globalThis.fetch = async (url, o = {}) => {
  const u = new URL(url), m = o.method || "GET", eq = (k) => (u.searchParams.get(k) || "").replace(/^eq\./, "");
  if (u.pathname === "/auth/v1/user") { const who = users[(o.headers.Authorization || "").slice(7).split(".")[0]]; return who ? J(who) : J({}, 401); }
  if (u.pathname.startsWith("/auth/v1/admin/users/")) { deletedUsers.push(u.pathname.split("/").pop()); return J({}); }
  if (u.pathname.endsWith("/push_subscriptions")) { push.delete(eq("sub")); return new Response(null, { status: 204 }); }
  if (u.pathname.endsWith("/chalkline_kv")) {
    if (m === "GET") { const v = kv.get(eq("k")); return J(v === undefined ? [] : [{ v, expires_at: null }]); }
    if (m === "POST") { for (const r of JSON.parse(o.body)) kv.set(r.k, r.v); return new Response(null, { status: 201 }); }
    const q = u.searchParams.get("k"); for (const k of [...kv.keys()]) if (q.startsWith("like.") ? k.startsWith(q.slice(5, -1)) : q.startsWith("in.") ? q.includes('"' + k + '"') : k === eq("k")) kv.delete(k);
    return new Response(null, { status: 204 });
  }
  if (u.pathname.endsWith("/user_content")) {
    const sub = eq("sub"), key = eq("key");
    if (m === "POST") { for (const r of JSON.parse(o.body)) content.set(r.sub + "|" + r.key, r.value); return J([{ updated_at: T }], 201); }
    if (m === "DELETE") { if (!sub) throw new Error("DELETE without an owner!"); const out = []; for (const k of [...content.keys()]) if (k.startsWith(sub + "|") && (!key || k === sub + "|" + key)) { content.delete(k); out.push({ key: k }); } return J(out); }
    return J([...content].filter(([k]) => k.startsWith(sub + "|") && (!key || k === sub + "|" + key)).map(([k, value]) => ({ key: k.split("|")[1], value, updated_at: T })));
  }
  if (/\/rpc\/(leaderboard|live|credits)_/.test(u.pathname)) { rpcs.push(u.pathname.split("/").pop() + " " + o.body); return new Response(null, { status: 204 }); }
  if (u.pathname.endsWith("/reviews")) {
    if (m === "POST") { for (const r of JSON.parse(o.body)) revs.set(r.sub, r); return new Response(null, { status: 201 }); }
    if (m === "DELETE") { if (!eq("sub")) throw new Error("DELETE without an owner!"); revs.delete(eq("sub")); return new Response(null, { status: 204 }); }
    if (m === "PATCH") { const v = revs.get(eq("sub")); if (v && (!u.searchParams.get("allow_public") || v.allow_public)) Object.assign(v, JSON.parse(o.body)); return new Response(null, { status: 204 }); }
    return J([...revs.values()].filter((v) => (!eq("sub") || v.sub === eq("sub")) && (!eq("status") || v.status === eq("status")) && (!u.searchParams.get("allow_public") || v.allow_public)));
  }
  if (u.hostname === "api.deepinfra.com") { ai.push(JSON.parse(o.body)); if (aiFail) return J({ detail: aiFail[1] }, aiFail[0]); return J({ choices: [{ message: { content: "{}" } }] }); }
  throw new Error("unexpected call " + url);
};
const env = { OWNER_ACCOUNTS: "Own@x.com", ENFORCE_AUTH: "on", SUPABASE_SERVICE_ROLE_KEY: "k", DEEPINFRA_API_KEY: "k", COMP_ACCOUNTS: "boss@x.com" };
let n = 0;   // a fresh token every call, so nothing is answered from memory
const call = async (path, who, body = {}, o = {}) => { const token = who + ".x." + (++n); const pend = [];
  const r = await worker.fetch(new Request("https://w.test" + path, { method: "POST", headers: { Origin: o.origin ?? "https://chalklinestudy.com", "Content-Type": "application/json", Authorization: "Bearer " + token }, body: JSON.stringify({ idToken: token, ...body }) }), env, { waitUntil: (p) => pend.push(p) });
  await Promise.all(pend); let d = null; try { d = await r.json(); } catch (e) {} return { s: r.status, d }; };
let bad = 0; const check = (name, ok, got) => { if (!ok) bad++; console.log((ok ? "  ok   " : "  FAIL ") + name + (ok ? "" : "   got " + JSON.stringify(got))); };
const read = async (who, key) => { const r = await call("/storage/get", who, { key }); return r.d && (r.d.value ?? null); };
const lesson = { purpose: "tutor", messages: [{ role: "user", content: "hi" }] };
reset(); let r;
check("a Google account reads its own lesson", (await read("g1", "session:a")) === "g1 lesson");
check("a rewritten profile can't read someone else's lesson", (await read("evil", "session:a")) !== "g1 lesson");
await call("/storage/set", "evil", { key: "session:a", value: "HACKED" });
check("...or overwrite it", content.get(G1 + "|session:a") === "g1 lesson", content.get(G1 + "|session:a"));
check("an email account with a rewritten profile can't either", (await read("evilmail", "session:a")) !== "g1 lesson");
r = await call("/storage/set", "mail", { key: "session:m", value: "hello" }); check("an email account can save", r.s === 200 && content.get(U(3) + "|session:m") === "hello", r);
r = await call("/deepinfra", "mail", lesson); check("an email account can have a lesson", r.s === 200, r);
r = await call("/subscription/status", "mail"); check("an email account has a plan status", r.s === 200 && r.d.tier === "free", r);
r = await call("/subscription/status", "unconfirmed"); check("an unconfirmed address gets no complimentary plan", !(r.d && r.d.active), r);
r = await call("/deepinfra", "nobody", lesson); check("no sign-in, no AI", r.s === 401, r);
r = await call("/deepinfra", "g1", lesson, { origin: "https://evil.example" }); check("other websites are refused", r.s === 403, r);
ai = []; await call("/deepinfra", "g1", { messages: [{ role: "user", content: "x" }], n: 50, model: "pricey", max_tokens: 9e9, vision: true });
check("the browser can't ask for 50 answers, a dearer model or endless length", ai.length === 1 && ai[0].n === undefined && ai[0].model !== "pricey" && ai[0].max_tokens <= 20000 && ai[0].vision === undefined, ai[0] && { ...ai[0], messages: 0 });
check("Google linked later: lessons from the email days come across", (await read("linked", "session:c")) === "from email days", [...content.keys()]);
if (process.argv[2]) { console.log(bad + " failed"); process.exit(0); }
reset(); r = await call("/account/delete", "g1", {}); check("deleting needs DELETE typed", r.s === 400 && content.has(G1 + "|session:a"), r);
kv.set("plan::" + G1, JSON.stringify({ subscriptionId: "s", activeUntil: Date.now() + 1e9 })); r = await call("/account/delete", "g1", { confirm: "DELETE" }); check("a live paid plan must be cancelled first", r.s === 409 && content.has(G1 + "|session:a"), r);
kv.clear(); kv.set("usage::" + G1 + "::d", "1"); kv.set("usage::" + G2 + "::d", "1"); r = await call("/account/delete", "g1", { confirm: "DELETE" });
check("delete removes that account and its sign-in", r.s === 200 && !content.has(G1 + "|session:a") && !kv.has("usage::" + G1 + "::d") && !push.has(G1) && deletedUsers.join() === U(1), { r, deletedUsers });
check("...and nobody else's", content.has(G2 + "|session:b") && kv.has("usage::" + G2 + "::d") && push.has(U(3)), [...content.keys()]);
r = await call("/reviews/save", "nobody", { rating: 5 }); check("no sign-in, no review", r.s === 401 && !revs.size, r);
r = await call("/reviews/save", "g2", { rating: 9 }); check("only 1 to 5 stars", r.s === 400 && !revs.size, r);
r = await call("/reviews/save", "g2", { rating: 4, text: " <b>Great</b>\n help ", name: "Thando Dube", level: "Boss", allowPublic: true, status: "approved" });
check("a review is saved, cleaned, and never approves itself", r.s === 200 && revs.get(G2).status === "new" && !/[<>\n]/.test(revs.get(G2).body) && revs.get(G2).level === "Student", revs.get(G2));
r = await call("/reviews/public", "nobody"); check("an unapproved review isn't public", r.s === 200 && r.d.reviews.length === 0, r);
for (const who of ["g1", "fakeown"]) { r = await call("/reviews/all", who); check(who + " can't list reviews", r.s === 403, r); r = await call("/reviews/status", who, { id: G2, status: "approved" }); check(who + " can't approve", r.s === 403 && revs.get(G2).status === "new", r); }
r = await call("/reviews/status", "own", { id: G2, status: "approved" }); r = await call("/reviews/public", "nobody");
check("an approved one is, with first name and initial only", r.d.reviews.length === 1 && r.d.reviews[0].name === "Thando D." && !JSON.stringify(r.d).includes(G2), r.d);
await call("/reviews/save", "g2", { rating: 2, text: "changed", allowPublic: true }); r = await call("/reviews/public", "nobody"); check("a changed review needs approving again", r.d.reviews.length === 0, r.d);
await call("/reviews/save", "mail", { rating: 5, text: "secret", allowPublic: false }); await call("/reviews/status", "own", { id: U(3), status: "approved" }); r = await call("/reviews/public", "nobody"); check("a private review can't be made public", r.d.reviews.length === 0, r.d);
r = await call("/account/delete", "g2", { confirm: "DELETE" }); check("deleting an account removes its review only", !revs.has(G2) && revs.has(U(3)), [...revs.keys()]);
check("friends and shared lessons go with a deleted account, and move with a linked one", rpcs.some((x) => x.startsWith("live_forget") && x.includes(G2)) && rpcs.some((x) => x.startsWith("live_move") && x.includes(U(6))), rpcs);
check("a deleted account leaves the leaderboard; linked accounts keep their points", rpcs.some((x) => x.startsWith("leaderboard_forget") && x.includes(G2)) && rpcs.some((x) => x.startsWith("leaderboard_move") && x.includes(U(6)) && x.includes("666666666666666666666")), rpcs);
// ---- the AI provider fails: nothing of it reaches the student, and it is never mistaken for a plan limit
reset(); for (const [st, msg] of [[402, "Payment required: top up your DeepInfra balance"], [401, "invalid api key"], [404, "model not found"], [429, "engine overloaded"], [500, "internal"], [502, "<html>bad gateway</html>"]]) {
  aiFail = [st, msg]; for (const [p, b] of [["/deepinfra", lesson], ["/deepinfra", { messages: lesson.messages }], ["/deepinfra", { ...lesson, purpose: "diagram" }], ["/kokoro-tts", { text: "hi" }], ["/stt", { audio: "AAAA" }]]) { r = await call(p, "g1", b);
    if (!(r.s === 503 && r.d.error.code === "ai_busy" && !/deepinfra|payment|balance|kokoro|key|html|HTTP/i.test(JSON.stringify(r.d)))) check("provider " + st + " on " + p, false, r); } }
check("a failing AI provider: a calm answer, never a 402", true);
aiFail = [422, "reasoning_effort not supported by deepinfra"]; r = await call("/deepinfra", "g1", { messages: lesson.messages }); check("a refused setting keeps its number, so the page can adapt", r.s === 422 && /reasoning/.test(r.d.error.message) && !/deepinfra/i.test(r.d.error.message), r);
aiFail = null; r = await call("/deepinfra", "nobody", lesson); check("our own answers are untouched", r.s === 401 && r.d.error.code === "auth_required", r);
console.log(bad ? bad + " FAILED" : "all passed"); process.exit(bad ? 1 : 0);
