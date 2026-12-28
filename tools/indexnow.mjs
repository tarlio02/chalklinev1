// Sends new, changed and removed pages to IndexNow (Bing and others), once the new version of the site is really live.
// The key is public by design: search engines read it at https://chalklinestudy.com/<key>.txt to know the message is ours.
// BEFORE = the commit that was live before; "all", unknown or without the key file: every page in the sitemap is sent.
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
const SITE = process.env.SITE || 'https://chalklinestudy.com', API = process.env.API || 'https://api.indexnow.org/indexnow', WAIT = +(process.env.WAIT || 15000), TRIES = 60;
const key = readdirSync('.').map(f => (/^([0-9a-f]{32})\.txt$/.exec(f) || [])[1]).find(k => k && readFileSync(k + '.txt', 'utf8').trim() === k);
if (!key) throw new Error('No key file in the root of the site');
const pages = x => new Map([...x.matchAll(/<loc>([^<]+)<\/loc>(?:\s*<lastmod>([^<]+)<\/lastmod>)?/g)].map(m => [m[1], m[2] || ''])), git = (...a) => execFileSync('git', a, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1e8 });
const now = pages(readFileSync('sitemap.xml', 'utf8')), before = process.env.BEFORE || 'all'; let was = null;
if (/^[0-9a-f]{40}$/.test(before) && !/^0+$/.test(before)) try { git('cat-file', '-e', before + ':' + key + '.txt'); was = pages(git('show', before + ':sitemap.xml')); } catch { was = null; }
let list = [...now.keys()];
if (was) {
  // a page counts as changed when its date moved, or when its own file did (two changes on one day keep the same date)
  const files = new Set(git('diff', '--name-only', before, 'HEAD').split('\n')), file = u => (new URL(u).pathname + 'index.html').slice(1);
  list = list.filter(u => was.get(u) !== now.get(u) || files.has(file(u))).concat([...was.keys()].filter(u => !now.has(u)));
}
if (!list.length) { console.log('No page changed: nothing to send'); process.exit(0); }
const sleep = ms => new Promise(r => setTimeout(r, ms)), get = async u => { try { const r = await fetch(u + '?t=' + Date.now(), { cache: 'no-store' }); return r.ok ? (await r.text()).trim() : ''; } catch { return ''; } };
let live = false;   // (a still newer version being live is fine too)
for (let i = 0; i < TRIES && !live; i++) { const up = pages(await get(`${SITE}/sitemap.xml`)); live = await get(`${SITE}/${key}.txt`) === key && list.every(u => !now.has(u) || (up.has(u) && up.get(u) >= now.get(u))); if (!live) await sleep(WAIT); }
if (!live) throw new Error('The new version is not live yet: nothing was sent');
for (let i = 0; i < 4; i++) {
  const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' }, body: JSON.stringify({ host: 'chalklinestudy.com', key, keyLocation: `https://chalklinestudy.com/${key}.txt`, urlList: list.slice(0, 10000) }) }).catch(e => ({ status: 0, text: async () => String(e) }));
  if (r.status === 200 || r.status === 202) { console.log(`Sent ${list.length} pages (answer ${r.status})`); list.slice(0, 20).forEach(u => console.log(' ', u)); process.exit(0); }
  console.log('Answer', r.status, (await r.text()).slice(0, 300)); if (r.status && r.status !== 429 && r.status < 500) break; await sleep(WAIT * 4);
}
throw new Error('IndexNow did not take the pages');
