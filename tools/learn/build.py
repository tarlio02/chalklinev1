#!/usr/bin/env python3
"""Builds the public topic pages at chalklinestudy.com/learn/ from the topic files in this folder.

    python3 tools/learn/build.py

Writes learn/<slug>/index.html for every topic, the learn/index.html hub, and the sitemap.xml at the repo root.
To add a topic, add an entry to one of the topics_*.py files (see the existing ones) and run this again.
Every page needs real, checked teaching content: Google ranks pages that genuinely help, and penalises sites
that publish many thin pages.
"""
import html, json, os, sys, datetime, importlib

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
SITE = 'https://chalklinestudy.com'
sys.path.insert(0, HERE)

SUBJECTS = [   # (module, subject name, colour, emoji)
    ('topics_biology', 'Biology', '#16A34A', '🧬'),
    ('topics_chemistry', 'Chemistry', '#9333EA', '⚗️'),
    ('topics_physics', 'Physics', '#EA580C', '⚡'),
    ('topics_maths', 'Maths', '#2563EB', '📐'),
    ('topics_economics', 'Economics', '#0F766E', '📈'),
]

E = html.escape
TODAY = datetime.date.today().isoformat()


def load():
    out = []
    for mod, name, col, emo in SUBJECTS:
        for t in importlib.import_module(mod).TOPICS:
            t = dict(t, subject=name, colour=col, emoji=emo)
            out.append(t)
    slugs = [t['slug'] for t in out]
    dup = {s for s in slugs if slugs.count(s) > 1}
    if dup:
        sys.exit('Duplicate slugs: %s' % ', '.join(sorted(dup)))
    for t in out:
        for r in t.get('related', []):
            if r not in slugs:
                sys.exit('%s: related topic "%s" does not exist' % (t['slug'], r))
    return out


HEAD = '''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="robots" content="index, follow, max-image-preview:large">
<link rel="canonical" href="{url}">
<meta name="theme-color" content="#FFFFFF">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" type="image/png" sizes="48x48" href="/favicon-48.png">
<link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png">
<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">
<meta property="og:type" content="article">
<meta property="og:site_name" content="Chalkline">
<meta property="og:url" content="{url}">
<meta property="og:title" content="{ogtitle}">
<meta property="og:description" content="{desc}">
<meta property="og:image" content="{site}/og-image.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{ogtitle}">
<meta name="twitter:description" content="{desc}">
<meta name="twitter:image" content="{site}/og-image.jpg">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Patrick+Hand&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/learn/assets/learn.css">
<script type="application/ld+json">{schema}</script>
<!-- Google Analytics, with the same cookie choice as the app (chalkline_consent) -->
<script>window.dataLayer=window.dataLayer||[];function gtag(){{dataLayer.push(arguments);}}
(function(){{var c=null;try{{c=localStorage.getItem('chalkline_consent');}}catch(e){{}}var no={{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'}};
gtag('consent','default',Object.assign({{analytics_storage:'denied',region:['AT','BE','BG','HR','CY','CZ','DK','EE','FI','FR','DE','GR','HU','IE','IT','LV','LT','LU','MT','NL','PL','PT','RO','SK','SI','ES','SE','IS','LI','NO','GB','CH']}},no));
gtag('consent','default',Object.assign({{analytics_storage:'granted'}},no));if(c==='granted'||c==='denied')gtag('consent','update',{{analytics_storage:c}});}})();
gtag('js',new Date());gtag('config','G-001G07ZMMQ');</script>
<script async src="https://www.googletagmanager.com/gtag/js?id=G-001G07ZMMQ"></script>
</head>
<body>
<header class="top"><a class="brand" href="/"><img src="/icon-192.png" alt="" width="34" height="34"><span>Chalkline</span></a>
<nav><a href="/learn/">Topics</a><a class="btn" href="/">Open the app</a></nav></header>
'''

FOOT = '''<footer class="foot"><div><a class="brand" href="/"><img src="/icon-192.png" alt="" width="26" height="26"><span>Chalkline</span></a>
<p>Your AI tutor on a live whiteboard. Any topic, drawn out step by step, plus quizzes, flashcards and handwritten notes.</p></div>
<div class="fl"><a href="/learn/">All topics</a><a href="/">Open the app</a><a href="mailto:hello@chalklinestudy.com">Contact</a></div>
<p class="credit">{credit}© {year} Chalkline</p></footer>
</body>
</html>
'''


def learn_link(t):
    from urllib.parse import quote
    return '/?learn=' + quote(t.get('learn', t['name']))


def board(t):
    """The whiteboard preview: the topic's key lines in handwriting on the app's board, with Emma beside it."""
    lines = ''.join('<li>%s</li>' % l for l in t['board'])   # board lines may hold <sup>/<sub>, written in the topic files
    pic = ''
    if t.get('board_img') == 'heart':
        pic = '<img class="bpic" src="/learn/assets/heart.svg" alt="Labelled diagram of the human heart" width="160" height="210">'
    return ('<figure class="board-wrap"><div class="board"><div class="surf"><p class="bt">%s</p>%s<ol class="bl">%s</ol></div></div>'
            '<div class="tray"></div><img class="emma" src="/learn/assets/emma.webp" alt="Emma, the Chalkline AI tutor" width="230" height="230">'
            '<figcaption><a class="cta" href="%s">▶ Learn this with Emma</a><span>Free · Emma teaches it live on the whiteboard, at your pace</span></figcaption></figure>'
            % (E(t['name']), pic, lines, E(learn_link(t))))


def page(t, by_slug):
    url = '%s/learn/%s/' % (SITE, t['slug'])
    title = '%s — %s | Chalkline' % (t['title'], t['subject'])
    if len(title) > 70:
        title = '%s | Chalkline' % t['title']
    faqs = t.get('faqs', [])
    schema = {'@context': 'https://schema.org', '@graph': [
        {'@type': 'LearningResource', 'name': t['title'], 'description': t['desc'], 'url': url, 'inLanguage': 'en',
         'learningResourceType': 'Explanation', 'educationalLevel': t.get('level', 'Secondary school and university'),
         'about': {'@type': 'Thing', 'name': t['name']}, 'isPartOf': {'@type': 'WebSite', 'name': 'Chalkline', 'url': SITE + '/'},
         'publisher': {'@type': 'Organization', 'name': 'Chalkline', 'url': SITE + '/', 'logo': SITE + '/icon-512.png'},
         'dateModified': TODAY},
        {'@type': 'BreadcrumbList', 'itemListElement': [
            {'@type': 'ListItem', 'position': 1, 'name': 'Topics', 'item': SITE + '/learn/'},
            {'@type': 'ListItem', 'position': 2, 'name': t['subject'], 'item': SITE + '/learn/#' + t['subject'].lower()},
            {'@type': 'ListItem', 'position': 3, 'name': t['name'], 'item': url}]}]}
    if faqs:
        schema['@graph'].append({'@type': 'FAQPage', 'mainEntity': [
            {'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': strip(a)}} for q, a in faqs]})
    h = HEAD.format(title=E(title), desc=E(t['desc']), url=url, ogtitle=E(t['title']), site=SITE,
                    schema=json.dumps(schema, ensure_ascii=False).replace('</', '<\\/'))
    body = ['<main class="art" style="--c:%s">' % t['colour'],
            '<p class="crumb"><a href="/learn/">Topics</a> › <a href="/learn/#%s">%s %s</a></p>' % (t['subject'].lower(), t['emoji'], t['subject']),
            '<h1>%s</h1>' % E(t['title']), '<p class="lede">%s</p>' % t['lede'], board(t)]
    if t.get('points'):
        body.append('<section class="keys"><h2>Key points</h2><ul>%s</ul></section>' % ''.join('<li>%s</li>' % p for p in t['points']))
    for hd, content in t['sections']:
        body.append('<section><h2>%s</h2>%s</section>' % (E(hd), content))
    if faqs:
        body.append('<section class="faq"><h2>Common questions</h2>%s</section>' % ''.join(
            '<details><summary>%s</summary><div>%s</div></details>' % (E(q), a) for q, a in faqs))
    body.append('<section class="end"><h2>Still not clicking?</h2><p>Emma can teach you %s one-on-one on a live whiteboard: she draws it out, checks you understand, '
                'and slows down where you need it.</p><a class="cta" href="%s">▶ Learn this with Emma</a></section>' % (E(t['name']), E(learn_link(t))))
    rel = [by_slug[r] for r in t.get('related', [])]
    if rel:
        body.append('<section class="rel"><h2>Related topics</h2><div class="cards">%s</div></section>' % ''.join(card(r) for r in rel))
    body.append('</main>')
    credit = 'Heart illustration: Servier Medical Art, CC BY 3.0. ' if t.get('board_img') == 'heart' else ''
    return h + '\n'.join(body) + FOOT.format(credit=credit, year=datetime.date.today().year)


def strip(a):
    import re
    return re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', '', a)).strip()


def card(t):
    return '<a class="card" href="/learn/%s/" style="--c:%s"><span class="cs">%s %s</span><b>%s</b><span class="cd">%s</span></a>' % (
        t['slug'], t['colour'], t['emoji'], t['subject'], E(t['name']), E(t['card']))


def hub(topics):
    url = SITE + '/learn/'
    desc = 'Clear, free explanations of the topics students search for most in biology, chemistry, physics, maths and economics, each with a live whiteboard lesson from Emma, your AI tutor.'
    schema = {'@context': 'https://schema.org', '@type': 'CollectionPage', 'name': 'Study topics explained', 'url': url, 'description': desc,
              'hasPart': [{'@type': 'LearningResource', 'name': t['title'], 'url': '%s/learn/%s/' % (SITE, t['slug'])} for t in topics]}
    h = HEAD.format(title='Study topics explained: biology, chemistry, physics, maths, economics | Chalkline', desc=E(desc), url=url,
                    ogtitle='Study topics explained, with a live AI tutor', site=SITE, schema=json.dumps(schema, ensure_ascii=False).replace('</', '<\\/'))
    parts = ['<main class="art hub"><h1>Study topics, explained</h1><p class="lede">Clear explanations of the topics students look up most. '
             'Read the summary, then let Emma teach it to you on a live whiteboard, at your pace.</p>']
    for mod, name, col, emo in SUBJECTS:
        ts = [t for t in topics if t['subject'] == name]
        parts.append('<section id="%s" class="subj" style="--c:%s"><h2>%s %s</h2><div class="cards">%s</div></section>' % (
            name.lower(), col, emo, name, ''.join(card(t) for t in ts)))
    parts.append('<section class="end"><h2>Can\'t see your topic?</h2><p>Emma can teach almost anything: type any topic, upload your notes or snap a photo of a question.</p>'
                 '<a class="cta" href="/">▶ Open Chalkline</a></section></main>')
    return h + '\n'.join(parts) + FOOT.format(credit='', year=datetime.date.today().year)


def main():
    topics = load()
    by_slug = {t['slug']: t for t in topics}
    for t in topics:
        d = os.path.join(ROOT, 'learn', t['slug'])
        os.makedirs(d, exist_ok=True)
        open(os.path.join(d, 'index.html'), 'w').write(page(t, by_slug))
    open(os.path.join(ROOT, 'learn', 'index.html'), 'w').write(hub(topics))
    urls = [(SITE + '/', '1.0'), (SITE + '/learn/', '0.8')] + [('%s/learn/%s/' % (SITE, t['slug']), '0.7') for t in topics]
    sm = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    sm += ['  <url><loc>%s</loc><lastmod>%s</lastmod><priority>%s</priority></url>' % (u, TODAY, p) for u, p in urls]
    sm.append('</urlset>')
    open(os.path.join(ROOT, 'sitemap.xml'), 'w').write('\n'.join(sm) + '\n')
    print('Built %d topic pages, the hub and sitemap.xml' % len(topics))


if __name__ == '__main__':
    main()
