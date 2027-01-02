// Home Screen push notifications (daily study reminders). If push-sw.js is ever missing, the offline app still works.
try { importScripts('./push-sw.js'); } catch (e) { /* push disabled */ }
// Chalkline service worker: lets the app open without internet.
const CACHE = 'chalkline-v3';
const C = 'https://cdnjs.cloudflare.com/ajax/libs/';
const APP = ['./', './index.html'];
// The app's pages are separate files the shell fetches when they are opened; saved here too so they open offline.
const PAGES = ['home', 'whiteboard', 'tutor', 'plan', 'summary', 'summary-history', 'summary-view', 'quiz-history', 'progress', 'notes', 'quiz']
  .map(p => './app/' + p + '.html').concat('./app/emma.webp', './app/emma-rig.js', './app/emma/rig.json', './app/emma/mouth.json', './app/emma/mouth.webp', './app/emma/moves.json', './app/emma/move-wave.mp4', './app/emma/move-wait.mp4', './app/emma/move-tin.mp4', './app/emma/move-think.mp4', './app/emma/move-tout.mp4', './app/emma/move-listen.mp4', './app/emma/talk.webp', './app/emma/idle.webp', './app/emma/think.webp', './app/emma/parts.png', './app/brain.js', './app/lesson-flow.js', './app/climb.js', './app/quiz/peak-night.webp', './app/quiz/peak-dawn.webp', './app/quiz/peak-far.webp', './app/quiz/peak-cloud.webp', './app/leaderboard.js', './app/live.js', './app/live-board.js', './app/avatar.js', './app/credits.js', './app/candy.css', './app/pop.js', './app/logo-lg.webp', './app/logo.webp', './app/hand.woff2', './app/hand.ttf', ['emma', 'quiz', 'summary', 'notes', 'cards', 'exam', 'trophy', 'books', 'solve', 'fox', 'm_on', 'm_off', 'm_now'].concat('stats maths code mind globe econ calc coins horn case dna flask atom plant temple people scales words'.split(' ').map(p => 's-' + p), 'age door bell star bin cookie rocket glass lock'.split(' ').map(p => 'p-' + p)).map(p => './app/candy/' + p + '.webp'));
const LIBS = [
  C + 'react/18.2.0/umd/react.production.min.js',
  C + 'react-dom/18.2.0/umd/react-dom.production.min.js',
  C + 'KaTeX/0.16.9/katex.min.css',
  C + 'KaTeX/0.16.9/katex.min.js',
  C + 'jspdf/2.5.1/jspdf.umd.min.js',
  C + 'pdf.js/3.11.174/pdf.min.js',
  'https://cdn.jsdelivr.net/npm/@excalidraw/excalidraw@0.17.6/dist/excalidraw.production.min.js',
  'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.121.0/dist/umd/supabase.js'
];
// Only these outside sites are saved. AI, sign-in and sync requests are never cached.
const HOSTS = ['cdnjs.cloudflare.com', 'cdn.jsdelivr.net', 'fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(async c => {
    await c.addAll(APP);
    await Promise.allSettled(PAGES.map(u => c.add(u)));
    await Promise.allSettled(LIBS.map(u => c.add(u)));
  }).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('chalkline-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

async function save(key, res) {
  if (res.ok || res.type === 'opaque') {
    const c = await caches.open(CACHE);
    await c.put(key, res.clone()).catch(() => {});
  }
  return res;
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const scope = new URL(self.registration.scope);

  // The app page: newest version when online, saved copy when offline.
  if (req.mode === 'navigate' && url.origin === scope.origin) {
    const isApp = url.pathname === scope.pathname || url.pathname === scope.pathname + 'index.html';
    if (!isApp) return;
    e.respondWith(fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }).then(r => save('./index.html', r))   // always ask the server for a newer version (cheap: unchanged pages answer 304)
      .catch(() => caches.match('./index.html')));
    return;
  }

  // A <video> asking for a clip itself: left to the browser, because Safari plays video only with range requests, which this cache does not answer.
  // (Emma's movements are fetched whole by app/emma-rig.js, so those are kept for offline use like any other file.)
  if (url.origin === scope.origin && /\/app\/emma\/[^/]+\.(mp4|webm|mov)$/.test(url.pathname) && (req.destination === 'video' || req.headers.has('range'))) return;

  // App pages (app/…): newest version when online, saved copy when offline.
  if (url.origin === scope.origin && url.pathname.startsWith(scope.pathname + 'app/')) {
    const key = url.origin + url.pathname;   // one copy per file, whatever query string asked for it
    e.respondWith(fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }).then(r => save(key, r))
      .catch(() => caches.match(key).then(hit => hit || Promise.reject(new Error('offline')))));
    return;
  }

  // Libraries and fonts: saved copy first.
  if (HOSTS.includes(url.hostname)) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => save(req, r))));
  }
});
