// The real worker.js and the real tools/db/quiz_scores.sql (in PGlite: npm i @electric-sql/pglite) with a pretend Supabase sign-in and AI. Used by quiz.test.mjs. Nothing real is contacted.
import { PGlite } from '@electric-sql/pglite'; import { readFileSync, writeFileSync, mkdtempSync } from 'fs'; import { tmpdir } from 'os'; import { join } from 'path'; import { pathToFileURL } from 'url';
const R = new URL('../../', import.meta.url).pathname;
const tmp = join(mkdtempSync(join(tmpdir(), 'cl-')), 'w.mjs'); writeFileSync(tmp, readFileSync(process.env.WORKER || R + 'worker.js'));
export const db = new PGlite();
await db.exec("create role anon; create role authenticated; create role service_role bypassrls; grant usage on schema public to service_role, anon, authenticated; create table chalkline_kv(k text primary key, v text not null, expires_at timestamptz); create table user_content(sub text, key text, value text, updated_at timestamptz default now(), primary key(sub,key)); create table push_subscriptions(sub text); create table reviews(sub text); grant all on all tables in schema public to service_role;");
await db.exec(readFileSync(R + 'tools/db/quiz_scores.sql', 'utf8')); await db.exec(readFileSync(R + 'tools/db/leaderboard_avatars.sql', 'utf8')); await db.exec(readFileSync(R + 'tools/db/premium_avatars.sql', 'utf8')); await db.exec(readFileSync(R + 'tools/db/credits.sql', 'utf8')); await db.exec(readFileSync(R + 'tools/db/live_lessons.sql', 'utf8')); await db.exec('set role service_role');
export const st = { ai: [], aiDown: false, judge: null, delay: 0, bank: null, n: 0 };
export const SUB = (n) => String(n).repeat(21).slice(0, 21);
const T = '2026-12-01T00:00:00Z', J = (o, s = 200) => new Response(JSON.stringify(o), { status: s }), nativeFetch = globalThis.fetch;
const sig = Object.fromEntries((await db.query("select proname, proargnames from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and proargnames is not null")).rows.map(r => [r.proname, r.proargnames]));
export const Q = [
  ['mc', 'Which organelle makes most of a cell\u2019s ATP?', ['Mitochondrion', 'Ribosome', 'Golgi body', 'Lysosome'], 'Most ATP is made on the inner membrane of the mitochondrion. Ribosomes build proteins.'],
  ['mc', 'What is the derivative of \\( x^2 + 3x \\)?', ['\\( 2x + 3 \\)', '\\( x + 3 \\)', '\\( 2x \\)', '\\( x^2 + 3 \\)'], 'Bring each power down: \\( 2x \\) and \\( 3 \\).'],
  ['fill', 'The ___ of a data set is its middle value once the values are in order.', [{ answer: 'median', alts: ['50th percentile'] }], 'Half of the values lie on each side of the median.'],
  ['tf', 'Water boils at a lower temperature on a high mountain than at sea level.', true, 'Air pressure is lower up there, so water boils sooner.'],
  ['mc', 'Which statement about price elasticity is correct when \\( |E_d| > 1 \\)?', ['Demand is elastic, so a price rise lowers total revenue', 'Demand is inelastic, so a price rise raises total revenue', 'Demand is unit elastic', 'Supply is perfectly elastic'], 'Quantity falls by a larger share than price rises.'],
  ['written', 'Explain why enzymes stop working well at very high temperatures.', 'The heat breaks the bonds holding the active site in shape, so the substrate no longer fits (the enzyme is denatured).', 'Look for: active site changes shape.'],
];
function fakeQuiz(sys) {
  const g = (r) => +((r.exec(sys) || [])[1] || 0), want = { mc: g(/- (\d+) multiple-choice/), tf: g(/- (\d+) true\/false/), fill: g(/- (\d+) fill-in/), written: g(/- (\d+) written/) }, out = [];
  for (const t in want) for (let i = 0; i < want[t]; i++) { const pool = Q.filter(q => q[0] === t), q = pool[i % pool.length], tag = i >= pool.length || st.n ? ' (' + (++st.n) + ')' : ''; if (!tag) st.n++;
    out.push(t === 'mc' ? { type: 'mc', question: q[1] + tag, options: q[2], correctIndex: 0, explanation: q[3] } : t === 'tf' ? { type: 'tf', question: q[1] + tag, answer: q[2], explanation: q[3] } : t === 'fill' ? { type: 'fill', question: q[1] + tag, blanks: q[2], explanation: q[3] } : { type: 'written', question: q[1] + tag, answer: q[2], explanation: q[3] }); }
  return JSON.stringify({ questions: out.sort((a, b) => (a.question.length * 7 % 11) - (b.question.length * 7 % 11)) });
}
globalThis.fetch = async (url, o = {}) => {
  const u = new URL(url), m = o.method || 'GET', eq = (k) => (u.searchParams.get(k) || '').replace(/^eq\./, '');
  if (u.hostname === '127.0.0.1' || u.hostname === 'localhost') return nativeFetch(url, o);
  if (u.pathname === '/auth/v1/user') { const t = (o.headers.Authorization || '').slice(7), k = /user(\d+)/.exec(Buffer.from(t.split('.')[1] || '', 'base64').toString() + t); if (!k) return J({}, 401); const id = SUB(k[1]); return J({ id: '0000000' + k[1].slice(-1) + '-1111-4222-8333-444444444444', email: 'user' + k[1] + '@example.com', email_confirmed_at: T, identities: [{ provider: 'google', id, identity_data: { sub: id } }] }); }
  if (u.pathname === '/realtime/v1/api/broadcast') { (st.pings = st.pings || []).push(...JSON.parse(o.body).messages); if (st.onPing) JSON.parse(o.body).messages.forEach(st.onPing); return new Response(null, { status: 202 }); }
  if (u.pathname.startsWith('/auth/v1/admin')) return J({});
  if (u.pathname.includes('/rpc/')) { const f = u.pathname.split('/').pop(), a = JSON.parse(o.body), names = sig[f].filter(k => a[k] !== undefined); try { const r = await db.query('select ' + f + '(' + names.map((k, i) => k + ' => $' + (i + 1)).join(',') + ') as r', names.map(k => a[k])); return J(r.rows[0].r === '' ? null : r.rows[0].r); } catch (e) { return J({ message: e.message }, 400); } }
  const tb = u.pathname.split('/').pop();
  if (tb === 'chalkline_kv') {
    if (m === 'GET') return J((await db.query('select v, expires_at from chalkline_kv where k=$1', [eq('k')])).rows);
    if (m === 'POST') { for (const r of JSON.parse(o.body)) await db.query('insert into chalkline_kv values($1,$2,$3) on conflict(k) do ' + (/ignore/.test(o.headers.Prefer) ? 'nothing' : 'update set v=excluded.v, expires_at=excluded.expires_at'), [r.k, r.v, r.expires_at]); return new Response(null, { status: 201 }); }
    return new Response(null, { status: 204 });
  }
  if (tb === 'user_content') {
    if (m === 'POST') { for (const r of JSON.parse(o.body)) await db.query('insert into user_content values($1,$2,$3,now()) on conflict(sub,key) do update set value=excluded.value, updated_at=now()', [r.sub, r.key, r.value]); return J([{ updated_at: new Date().toISOString() }], 201); }
    if (m === 'DELETE') { await db.query('delete from user_content where sub=$1' + (eq('key') ? ' and key=$2' : ''), eq('key') ? [eq('sub'), eq('key')] : [eq('sub')]); return J([]); }
    return J((await db.query('select key,value,updated_at from user_content where sub=$1' + (eq('key') ? ' and key=$2' : '') + ' order by key', eq('key') ? [eq('sub'), eq('key')] : [eq('sub')])).rows.slice(+u.searchParams.get('offset') || 0));
  }
  if (tb === 'reviews' || tb === 'push_subscriptions') return m === 'GET' ? J([]) : new Response(null, { status: 204 });
  if (u.hostname === 'api.deepinfra.com') {
    const b = JSON.parse(o.body), sys = b.messages[0].content, usr = b.messages[b.messages.length - 1].content; st.ai.push({ sys, usr });
    if (st.delay) await new Promise(r => setTimeout(r, st.delay)); if (st.aiDown) return J({ detail: 'engine overloaded' }, 429);
    const c = /quiz generator/.test(sys) ? (st.bank ? st.bank(sys, usr) : fakeQuiz(sys)) : /verdict/.test(sys) ? (st.judge ? st.judge(sys, usr) : JSON.stringify({ verdict: /active site|shape|denatur|percentile|middle number/i.test(usr.split('Student').pop()) ? 'correct' : 'partial', feedback: 'You have the main idea. Add what happens to the active site.' })) : 'Think about what each part does.';
    return J({ choices: [{ message: { content: c } }] });
  }
  throw new Error('unexpected call ' + url);
};
const worker = (await import(pathToFileURL(tmp))).default;
export const env = { SUPABASE_SERVICE_ROLE_KEY: 'x', DEEPINFRA_API_KEY: 'x', ENFORCE_AUTH: 'on', COMP_ACCOUNTS: SUB(1) + ',' + SUB(2) };
export async function send(path, headers, body, method = 'POST') { const w = []; const r = await worker.fetch(new Request('https://api.takundamambudzi02.workers.dev' + path, { method, headers, body: method === 'POST' ? body : undefined }), env, { waitUntil: p => w.push(p) }); return r; }
export async function call(path, user, body) { const r = await send(path, { Origin: 'https://chalklinestudy.com', 'Content-Type': 'application/json', ...(user ? { Authorization: 'Bearer user' + user } : {}) }, JSON.stringify(body)); return { s: r.status, d: JSON.parse(await r.text()) }; }
