#!/usr/bin/env python3
"""Checks every public page before a push:  python3 tools/tests/seo_check.py
Titles, descriptions, canonicals, one h1, valid JSON-LD, sitemap matches the pages, no broken internal links, images or anchors,
hreflang pairs point back at each other, and the app's own screens stay out of search."""
import glob, json, os, re, sys
from html import unescape
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')); os.chdir(ROOT)
SITE = 'https://chalklinestudy.com'
bad = []
def err(p, m): bad.append('%s: %s' % (p, m))
pages = {'/': 'index.html'}
for f in glob.glob('**/index.html', recursive=True):
    if f != 'index.html' and not f.startswith(('app/', 'tools/')): pages['/' + f[:-10]] = f
titles, descs, alts, public = {}, {}, {}, set()
def one(rx, s): m = re.search(rx, s, re.S); return unescape(m[1]) if m else ''
def exists(u):
    u = u.split('#')[0].split('?')[0]
    return u in pages or (u != '/' and os.path.isfile(u.lstrip('/')))
for url, f in sorted(pages.items()):
    s = open(f, encoding='utf-8').read()
    if 'http-equiv="refresh"' in s:
        to = one(r'url=([^"]+)"', s)
        if to not in pages: err(url, 'redirects to a missing page ' + to)
        if one(r'rel="canonical" href="([^"]*)"', s) != SITE + to: err(url, 'redirect canonical')
        continue
    public.add(url); head = s[:s.index('</head>')] if url == '/' else s
    t, d = one(r'<title>(.*?)</title>', head), one(r'<meta name="description" content="([^"]*)"', head)
    if not 15 <= len(t) <= 72: err(url, 'title length %d' % len(t))
    if not 70 <= len(d) <= 175: err(url, 'description length %d' % len(d))
    for v, seen, what in ((t, titles, 'title'), (d, descs, 'description')):
        if v in seen: err(url, 'same %s as %s' % (what, seen[v]))
        seen[v] = url
    if one(r'rel="canonical" href="([^"]*)"', head) != SITE + url: err(url, 'canonical')
    if one(r'property="og:url" content="([^"]*)"', head) != SITE + url: err(url, 'og:url')
    if 'noindex' in one(r'name="robots" content="([^"]*)"', head): err(url, 'noindex')
    for k in ('og:title', 'og:description', 'og:image'):
        if 'property="%s"' % k not in head: err(url, 'no ' + k)
    if 'name="twitter:card"' not in head: err(url, 'no twitter card')
    body = s if url != '/' else s[s.index('<div id="ld-root">'):s.index('</footer>')]
    if len(re.findall(r'<h1[ >]', body)) != 1: err(url, '%d h1' % len(re.findall(r'<h1[ >]', body)))
    lds = re.findall(r'<script type="application/ld\+json">(.*?)</script>', s, re.S)
    if not lds: err(url, 'no JSON-LD')
    for x in lds:
        try: j = json.loads(x)
        except ValueError as e: err(url, 'JSON-LD %s' % e); continue
        for n in j.get('@graph', [j]):
            if n.get('@type') == 'BreadcrumbList':
                for i in n['itemListElement']:
                    if i['item'].replace(SITE, '') not in pages: err(url, 'breadcrumb to ' + i['item'])
    alts[url] = dict(re.findall(r'hreflang="([^"]+)" href="%s([^"]*)"' % SITE, head))
    ids = set(re.findall(r'\bid="([^"]+)"', s))
    for a in re.findall(r'<a\b[^>]*?\bhref="([^"]*)"', body):
        a = unescape(a)
        if a.startswith(SITE): a = a[len(SITE):] or '/'
        if a.startswith('#'):
            if a != '#' and a[1:] not in ids: err(url, 'anchor ' + a)
        elif a.startswith('/') and not exists(a): err(url, 'broken link ' + a)
        elif a.startswith('/') and a.split('#')[0].split('?')[0] in pages and 'http-equiv="refresh"' in open(pages[a.split('#')[0].split('?')[0]]).read(3000): err(url, 'links to a moved page ' + a)
    for a in re.findall(r'<(?:img|source|video)\b[^>]*?\b(?:src|srcset|poster)="(/[^" ]*)', body) + [x.replace(SITE, '') for x in re.findall(r'property="og:image" content="([^"]*)"', head)]:
        if not exists(a): err(url, 'missing file ' + a)
    for im in re.findall(r'<img\b[^>]*>', body):
        if 'alt=' not in im: err(url, 'image without alt ' + im[:80])
for u, a in alts.items():
    for lang, to in a.items():
        if alts.get(to) != a: err(u, 'hreflang %s does not match back' % lang)
sm = set(x.replace(SITE, '') for x in re.findall(r'<loc>(.*?)</loc>', open('sitemap.xml').read()))
for x in sm - public: err('sitemap', 'lists ' + x)
for x in public - sm: err('sitemap', 'is missing ' + x)
if 'Sitemap: %s/sitemap.xml' % SITE not in open('robots.txt').read(): err('robots.txt', 'sitemap line')
for f in glob.glob('app/*.html') + ['404.html']:
    if 'noindex' not in open(f).read(4000): err(f, 'should be noindex')
linked = set()
for u in public: linked |= {x.split('#')[0].split('?')[0] for x in re.findall(r'href="(/[^"]*)"', open(pages[u]).read()) if x.split('#')[0].split('?')[0] != u}
for u in public - linked: err(u, 'no page links here')
print('\n'.join(bad) if bad else 'seo check: %d public pages, all passed' % len(public)); sys.exit(bool(bad))
