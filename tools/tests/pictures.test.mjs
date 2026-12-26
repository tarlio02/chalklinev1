// Checks which saved pictures are reused, and how many new ones each plan gets, against a pretend Supabase, KV and DeepInfra.
//   node tools/tests/pictures.test.mjs [path/to/worker.js]
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os"; import { join } from "node:path"; import { pathToFileURL } from "node:url";
const src = process.argv[2] || new URL("../../worker.js", import.meta.url).pathname;
const tmp = join(mkdtempSync(join(tmpdir(), "cl-")), "w.mjs"); writeFileSync(tmp, readFileSync(src));
let worker, load = 0; const fresh = async () => { worker = (await import(pathToFileURL(tmp) + "?" + (++load))).default; };   // a server with nothing in its memory
const T = "2026-12-01T00:00:00Z", ids = {};
const user = (name) => { const id = ids[name] ||= String(100000000000000000000n + BigInt(Object.keys(ids).length + 1)); return { id: "0000000" + (Object.keys(ids).indexOf(name) % 10) + "-1111-4222-8333-44444444444" + (Object.keys(ids).indexOf(name) % 10), email: name + "@x.com", email_confirmed_at: T, user_metadata: { sub: id }, identities: [{ provider: "google", id, identity_data: { sub: id } }] }; };
let kv, pics, made, fail, clock = 0, big = "";
const lib = { get: async (k) => { const e = pics.get(k); return e && e.until > Date.now() ? e.v : null; }, put: async (k, v, o) => { pics.set(k, { v, until: Date.now() + o.expirationTtl * 1000 }); } };
const J = (o, s = 200) => new Response(JSON.stringify(o), { status: s });
globalThis.fetch = async (url, o = {}) => {
  const u = new URL(url), m = o.method || "GET", eq = (k) => (u.searchParams.get(k) || "").replace(/^eq\./, "");
  if (u.pathname === "/auth/v1/user") { const n = (o.headers.Authorization || "").slice(7).split(".")[0]; return n && n !== "nobody" ? J(user(n)) : J({}, 401); }
  if (u.pathname.endsWith("/chalkline_kv")) {
    if (m === "GET") { await new Promise((r) => setTimeout(r, 2)); const v = kv.get(eq("k")); return J(v === undefined ? [] : [{ v, expires_at: null }]); }
    if (m === "POST") { for (const r of JSON.parse(o.body)) kv.set(r.k, r.v); return new Response(null, { status: 201 }); }
    return new Response(null, { status: 204 });
  }
  if (u.hostname === "api.deepinfra.com") { await new Promise((r) => setTimeout(r, 5)); if (fail) return J({ detail: "Payment required" }, 402); made.push(JSON.parse(o.body).prompt); return J({ images: [big || "data:image/png;base64,PIC" + made.length], inference_status: { cost: 0.0336 } }); }
  if (/user_content|push_/.test(u.pathname)) return J([]);
  throw new Error("unexpected call " + url);
};
const env = { ENFORCE_AUTH: "on", SUPABASE_SERVICE_ROLE_KEY: "k", DEEPINFRA_API_KEY: "k", PICTURES: lib, COMP_ACCOUNTS: "paid@x.com,paid2@x.com" };
const reset = async () => { await fresh(); kv = new Map(); pics = new Map(); made = []; fail = false; };
let n = 0; const ask = async (who, b) => { const pend = [];
  const r = await worker.fetch(new Request("https://w.test/image", { method: "POST", headers: { Origin: "https://chalklinestudy.com", "Content-Type": "application/json", Authorization: "Bearer " + who + ".x." + (++n), "CF-Connecting-IP": "1.1.1.1" }, body: JSON.stringify(b) }), env, { waitUntil: (p) => pend.push(p) });
  await Promise.all(pend); return { s: r.status, d: await r.json().catch(() => null) }; };
let bad = 0; const check = (name, ok, got) => { if (!ok) bad++; console.log((ok ? "  ok   " : "  FAIL ") + name + (ok ? "" : "   got " + JSON.stringify(got))); };
const D = (subject, aspect = "3:2") => ({ style: "diagram", subject, aspect }), S = (subject) => ({ style: "sketch", subject }), P = (subject) => ({ style: "plate", subject });
const pair = async (name, a, b, same) => { await reset(); const x = await ask("paid", a), y = await ask("paid2", b); check((same ? "reused: " : "kept apart: ") + name, x.s === 200 && y.s === 200 && made.length === (same ? 1 : 2) && (!same || y.d.cached), [x, y, made.length]); };
// ---- the same thing, asked for differently
await pair("exactly the same", D("Plant cell: main parts (Biology). Labels: nucleus, vacuole, cell wall."), D("Plant cell: main parts (Biology). Labels: nucleus, vacuole, cell wall."), true);
await pair("another box shape", D("Plant cell: main parts (Biology). Labels: nucleus, vacuole, cell wall.", "3:2"), D("Plant cell: main parts (Biology). Labels: nucleus, vacuole, cell wall.", "4:3"), true);
await pair("labels in another order", D("Plant cell (Biology). Labels: nucleus, vacuole, cell wall."), D("Plant cell (Biology). Labels: cell wall, nucleus, vacuole."), true);
await pair("another course name", D("Plant cell (Biology). Labels: nucleus, vacuole, cell wall."), D("Plant cell (Life Sciences 11). Labels: nucleus, vacuole, cell wall."), true);
await pair("one label fewer", D("Human heart: four chambers (Biology). Labels: left atrium, right atrium, left ventricle, right ventricle, aorta."), D("Human heart: the four chambers (Biology). Labels: left atrium, right atrium, left ventricle, right ventricle."), true);
await pair("title words the other way round", D("The human heart (Biology). Labels: atrium, ventricle, aorta."), D("Heart, human (Biology). Labels: atrium, ventricle, aorta."), false);
await pair("a picture with small words changed", S("a red fox in the snow"), S("the red fox in snow"), true);
await pair("a brief worded a little differently", D("Volcano: magma chamber, main vent, crater and ash cloud drawn in cross section (Geography). Labels: crater, main vent, magma chamber."), D("Volcano: cross section with magma chamber, main vent, crater, ash cloud (Geography). Labels: crater, main vent, magma chamber."), true);
// ---- different things that look alike in words
await pair("plant cell / animal cell", D("Plant cell (Biology). Labels: nucleus, cytoplasm, membrane."), D("Animal cell (Biology). Labels: nucleus, cytoplasm, membrane."), false);
await pair("a label that isn't on it", D("Plant cell (Biology). Labels: nucleus, vacuole."), D("Plant cell (Biology). Labels: nucleus, vacuole, chloroplast."), false);
await pair("three labels too many", D("Eye (Biology). Labels: lens, iris, cornea, retina, pupil."), D("Eye (Biology). Labels: lens, iris."), false);
await pair("30 degrees / 60 degrees", D("Block on a slope at 30 degrees (Physics). Labels: weight, normal force, friction."), D("Block on a slope at 60 degrees (Physics). Labels: weight, normal force, friction."), false);
await pair("x + 2 / x - 2", D("Area model of (x + 2)(x + 3) (Maths)."), D("Area model of (x - 2)(x + 3) (Maths)."), false);
await pair("with / without friction", D("Block on a slope with friction (Physics). Labels: weight, normal force, block."), D("Block on a slope without friction (Physics). Labels: weight, normal force, block."), false);
await pair("convex / concave", D("Ray diagram: light through a convex lens (Physics). Labels: focus, object, image."), D("Ray diagram: light through a concave lens (Physics). Labels: focus, object, image."), false);
await pair("series / parallel", D("Two bulbs: joined in series (Physics). Labels: bulb, battery, switch."), D("Two bulbs: joined in parallel (Physics). Labels: bulb, battery, switch."), false);
await pair("metaphase / anaphase", D("Cell division: chromosomes at metaphase (Biology). Labels: spindle, chromosome, centriole."), D("Cell division: chromosomes at anaphase (Biology). Labels: spindle, chromosome, centriole."), false);
await pair("increasing / decreasing", D("Demand shift: demand increasing (Economics). Labels: price, quantity, demand."), D("Demand shift: demand decreasing (Economics). Labels: price, quantity, demand."), false);
await pair("glucose to starch / starch to glucose", D("Glucose to starch (Biology). Labels: enzyme, water, bond."), D("Starch to glucose (Biology). Labels: enzyme, water, bond."), false);
await pair("cell in biology / cell in physics", D("Cell (Biology). No labels."), D("Cell (Physics). No labels."), false);
await pair("H\u2082O / CO\u2082", D("Molecule of H\u2082O (Chemistry). Labels: atom, bond."), D("Molecule of CO\u2082 (Chemistry). Labels: atom, bond."), false);
await pair("two different Chinese subjects", S("\u690d\u7269\u7ec6\u80de"), S("\u52a8\u7269\u7ec6\u80de"), false);
await pair("tall / wide", D("Tree (Biology). Labels: root, stem, leaf.", "9:16"), D("Tree (Biology). Labels: root, stem, leaf.", "16:9"), false);
await pair("words / no words", D("Human heart (Biology). No labels."), P("human heart"), false);
await pair("sketch / textbook drawing", S("human heart"), P("human heart"), false);
await pair("a dog / a dog and a cat", S("a dog on a beach"), S("a dog and a cat on a beach"), false);
await pair("different parts asked for", P("flower, showing petal, sepal, stamen, stigma"), P("flower, showing root, leaf, stem"), false);
// ---- how many new ones
const topics = ["volcano", "heart", "lung", "river delta", "glacier", "ribosome", "kidney", "bridge", "castle", "lighthouse", "camel", "owl", "cactus", "tractor", "piano", "anchor", "windmill", "pyramid", "canoe", "telescope", "beehive", "saddle", "violin", "kettle"];
await reset(); let r, ok = 0; for (const t of topics.slice(0, 6)) { r = await ask("ann", S(t)); if (r.s === 200) ok++; if (t === "volcano") check("the app is told how many are left", r.d.left === 0, r.d); }
check("Free: 1 new picture a day", ok === 1 && made.length === 1, [ok, made.length]);
check("...then a clear message and nothing spent", r.s === 429 && r.d.error.code === "diagram_daily_cap" && r.d.left === 0 && /today's new picture\./.test(r.d.error.message) && /20 a day with Pro/.test(r.d.error.message), r);
r = await ask("ann", S("the volcano")); check("...but saved pictures still come", r.s === 200 && r.d.cached, r);
r = await ask("ben", S("glacier")); check("another student on the same network has their own", r.s === 200, r);
await ask("eve", S("heart")); let hits = 0; for (let i = 0; i < 25; i++) { r = await ask("cat", S("heart")); if (r.s === 200 && r.d.cached) hits++; }
check("25 saved pictures don't use up the day", hits === 25, hits); r = await ask("cat", S("owl")); check("...a new one is still allowed", r.s === 200 && r.d.left === 0, r);
await reset(); const all = await Promise.all(topics.slice(0, 6).map((t) => ask("dan", S(t)))); check("6 asked for at once: still only 1", made.length === 1 && all.filter((x) => x.s === 200).length === 1, [made.length, all.map((x) => x.s)]);
await reset(); fail = true; for (const t of topics.slice(0, 5)) r = await ask("eve", S(t)); check("a failed picture isn't kept, and the provider's reason isn't shown", r.s === 503 && r.d.error.code === "ai_busy" && !/payment/i.test(JSON.stringify(r.d)) && ![...pics.keys()].some((k) => k.startsWith("pic")), [r, [...pics.keys()]]);
fail = false; r = await ask("eve", S("owl")); check("...and isn't counted", r.s === 200 && r.d.left === 0, r);
const realNow = Date.now; let shift = 0; Date.now = () => realNow() + shift;
await reset(); ok = 0; for (const t of topics) { r = await ask("paid", S(t)); if (r.s === 200) ok++; shift += 10000; }
check("Pro and Max: 20 new pictures a day", ok === 20 && made.length === 20, [ok, made.length, r]);
await reset(); env.DIAGRAM_FREE_DAILY = "0"; r = await ask("fay", S("owl")); check("the Free number can be set on the worker, 0 included", r.s === 429, r); delete env.DIAGRAM_FREE_DAILY;
await reset(); env.DIAGRAM_DAILY_BUDGET_USD = "0.1"; for (const t of topics.slice(0, 4)) r = await ask("paid", S(t)); check("the whole app's daily budget still holds", r.s === 429 && r.d.error.code === "diagram_budget", r); delete env.DIAGRAM_DAILY_BUDGET_USD;
// ---- how long they are kept
const day = 864e5; await reset(); await ask("paid", S("owl")); shift += 100 * day; await fresh(); r = await ask("paid", S("owl")); check("still there after 100 days", r.d.cached, r);
shift += 100 * day; await fresh(); r = await ask("paid", S("owl")); check("a reused one is kept for longer", r.d.cached, r); shift += 121 * day; await fresh(); r = await ask("paid", S("owl")); check("one nobody asks for leaves after 60 days", !r.d.cached && r.s === 200, r);
Date.now = realNow;
r = await ask("nobody", S("owl")); check("signed out: refused", r.s === 401, r);
// ---- saved pictures are shrunk for everyone after the first student
const png = (n) => "data:image/png;base64," + Buffer.alloc(n, 7).toString("base64"); let shrunk = 0;
const images = (size) => ({ input: () => ({ output: async (o) => ({ response: () => { shrunk++; if (size < 0) throw new Error("9422"); return new Response(Buffer.alloc(size, 1), { headers: { "Content-Type": o.format } }); } }) }) });
await reset(); big = png(90000); env.IMAGES = images(9000); await ask("ann", S("owl")); await fresh(); r = await ask("bob", S("owl"));
check("another student gets the small copy, free", r.d.cached && r.d.image.startsWith("data:image/webp;base64,") && r.d.image.length < 13000 && made.length === 1 && shrunk === 1, [r.s, String(r.d.image).slice(0, 40), made.length, shrunk]);
r = await ask("bob", S("volcano")); check("...and it didn't use up their own new picture", r.s === 200 && made.length === 2, r.s);
await reset(); env.IMAGES = images(-1); await ask("ann", S("owl")); await fresh(); r = await ask("bob", S("owl")); check("shrinking fails: the full picture is still shared", r.d.cached && r.d.image === big, r.s);
delete env.IMAGES; big = "";
await reset(); delete env.PICTURES; await ask("paid", S("owl")); await fresh(); r = await ask("paid", S("owl")); check("no library bound: still works", r.s === 200 && made.length === 2, r);
console.log(bad ? bad + " FAILED" : "all passed"); process.exit(bad ? 1 : 0);
