#!/usr/bin/env python3
"""Builds the public topic pages at chalklinestudy.com/learn/ from the topic files in this folder.

    python3 tools/learn/build.py

Writes learn/<slug>/index.html for every topic, a page per subject (learn/<subject>/), the learn/index.html hub,
the feature pages (/<slug>/, from features.py), the guides (/guides/<slug>/, from guides_*.py), the blog (/blog/<slug>/, from blog.py), the pricing, about,
privacy and terms pages (the last two copied from the text in index.html), 404.html, llms.txt and the sitemap.xml at the repo root.
A page's "last updated" date only changes when its content changes (kept in lastmod.json), so Google can trust it.
To add a topic, add an entry to one of the topics_*.py files (see the existing ones) and run this again.
Every page needs real, checked teaching content: Google ranks pages that genuinely help, and penalises sites
that publish many thin pages.
"""
import html, json, os, re, sys, datetime, importlib

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
SITE = 'https://chalklinestudy.com'
sys.path.insert(0, HERE)
import seo   # search titles and exam-style questions
import asked

SUBJECTS = [   # (module, subject name, colour, emoji)
    ('topics_biology', 'Biology', '#15803D', '🧬'),
    ('topics_chemistry', 'Chemistry', '#9333EA', '⚗️'),
    ('topics_physics', 'Physics', '#C2410C', '⚡'),
    ('topics_maths', 'Maths', '#2563EB', '📐'),
    ('topics_economics', 'Economics', '#0F766E', '📈'),
]

SUBJECT_INTRO = {
    'Biology': 'Cells, genetics, the human body, plants and evolution: the biology topics students look up most, explained clearly with the key terms examiners want.',
    'Chemistry': 'Atoms, bonding, moles, reactions and acids: the chemistry topics that trip people up most, explained step by step with worked examples.',
    'Physics': 'Forces, motion, energy, electricity and waves: physics explained with the equations, units and worked examples you need.',
    'Maths': 'Algebra, geometry, trigonometry, calculus and probability, explained with clear methods and worked examples you can follow line by line.',
    'Economics': 'Markets, elasticity, growth, inflation and policy: the core of micro and macroeconomics, with the diagrams explained.',
}

E = html.escape
TODAY = datetime.date.today().isoformat()


def load():
    out = []
    for mod, name, col, emo in SUBJECTS:
        for t in importlib.import_module(mod).TOPICS:
            t = dict(t, subject=name, colour=col, emoji=emo)
            t['seo_title'] = seo.TITLES.get(t['slug'])
            t['lvl'], t['level'] = seo.level(t['slug'])
            t['exam'] = seo.EXAM.get(t['slug'], [])
            add = asked.ASKED.get(t['slug'], {})          # answers to what students search for
            t['sections'] = list(t['sections'])
            for at, hd, content in sorted(add.get('sections', []), key=lambda x: -x[0]):
                t['sections'].insert(at, (hd, content))
            t['faqs'] = list(t.get('faqs', [])) + add.get('faqs', [])
            t['film'] = asked.FILM.get(t['slug'])
            out.append(t)
    slugs = [t['slug'] for t in out]
    missing = [s for s in slugs if s not in seo.TITLES or len(seo.EXAM.get(s, [])) < 2]
    if missing:
        sys.exit('Topics need a title and two exam questions in seo.py: %s' % ', '.join(missing))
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
<script>/* light or dark: the choice made in Chalkline's settings; without one, light (same rule as the homepage) */
(function(){{var K='chalkline_theme',q=window.matchMedia?matchMedia('(prefers-color-scheme: dark)'):null;function a(){{var m=null;try{{m=localStorage.getItem(K);}}catch(e){{}}var d=m==='dark'||(m==='auto'&&!!(q&&q.matches)),t=document.querySelector('meta[name="theme-color"]');document.documentElement.classList.toggle('dk',d);if(t)t.setAttribute('content',d?'#0F1115':'#FFFFFF');}}
a();if(q&&q.addEventListener)q.addEventListener('change',a);addEventListener('storage',function(e){{if(e.key===K)a();}});addEventListener('pageshow',a);}})();</script>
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
<nav><a href="/learn/">Topics</a><a class="hide-s" href="/guides/">Guides</a><a class="hide-s" href="/blog/">Blog</a><a class="hide-s" href="/ai-tutor/">AI tutor</a><a class="hide-s" href="/pricing/">Pricing</a><a class="btn" href="/">Try Chalkline</a></nav></header>
'''

FOOT = '''<footer class="foot"><div><a class="brand" href="/"><img src="/icon-192.png" alt="" width="26" height="26"><span>Chalkline</span></a>
<p>Your AI tutor on a live whiteboard. Any topic, drawn out step by step, plus quizzes, flashcards and handwritten notes.</p>
<p class="soc"><a href="https://www.tiktok.com/@chalklinestudy.com" target="_blank" rel="noopener" aria-label="TikTok" title="TikTok"><img src="/social/tiktok.svg" alt="" width="44" height="44" loading="lazy"></a> <a href="https://www.instagram.com/chalkline_study_ai" target="_blank" rel="noopener" aria-label="Instagram" title="Instagram"><img src="/social/instagram.svg" alt="" width="44" height="44" loading="lazy"></a> <a href="https://www.youtube.com/@ChalklineLiveTutor" target="_blank" rel="noopener" aria-label="YouTube" title="YouTube"><img src="/social/youtube.svg" alt="" width="44" height="44" loading="lazy"></a></p></div>
{links}
<p class="credit">{credit}© {year} Chalkline</p></footer>
</body>
</html>
'''


def foot_links():
    from features import FEATURES
    subj = ''.join('<a href="/learn/%s/">%s</a>' % (n.lower(), n) for _, n, _, _ in SUBJECTS)
    feat = ''.join('<a href="/%s/">%s</a>' % (f['slug'], E(f['nav'])) for f in FEATURES)
    gd = ''.join('<a href="/guides/%s/">%s</a>' % (g['slug'], E(g['nav'])) for g in guides())
    return ('<div class="fl"><b>Topics</b><a href="/learn/">All topics</a>%s</div>'
            '<div class="fl"><b>Guides</b><a href="/guides/">All guides</a><a href="/blog/">Blog</a>%s</div>'
            '<div class="fl"><b>Chalkline</b>%s<a href="/pricing/">Pricing</a><a href="/">Open the app</a><a href="/about/">About</a><a href="/privacy/">Privacy</a><a href="/terms/">Terms</a><a href="mailto:hello@chalklinestudy.com">Contact</a></div>') % (subj, gd, feat)


def foot(credit=''):
    return FOOT.format(credit=credit, year=datetime.date.today().year, links=foot_links())


def learn_link(t):
    from urllib.parse import quote
    return '/?learn=' + quote(t.get('learn', t['name']))


def wb(title, lines, href, cta, note, ask, pic='', slug=''):
    """The whiteboard preview, built to look like the board in the app: the metal frame with its corner screws, the cream
    surface, Emma standing at the corner, and the app's "Tap to talk" bar underneath. When tools/learn/render_boards.js has
    drawn this page's board on the real Chalkline whiteboard (learn/boards/<slug>.webp, and -m.webp in the phone shape),
    that picture fills the surface; the title and key lines stay in the page as text for search engines and screen readers."""
    items = ''.join('<li>%s</li>' % l for l in lines)
    img = slug and os.path.exists(os.path.join(ROOT, 'learn', 'boards', slug + '.webp'))
    if img:
        alt = '%s on the Chalkline whiteboard: %s' % (title, '; '.join(re.sub('<[^>]+>', '', l) for l in lines))
        from PIL import Image
        (dw, dh), (mw, mh) = [Image.open(os.path.join(ROOT, 'learn', 'boards', slug + x + '.webp')).size for x in ('', '-m')]
        inner = ('<picture><source media="(max-width:640px)" srcset="/learn/boards/%s-m.webp" width="%d" height="%d">'
                 '<img class="bimg" src="/learn/boards/%s.webp" alt="%s" width="%d" height="%d" fetchpriority="high"></picture>'
                 '<div class="vh"><p>%s</p><ol>%s</ol></div>' % (slug, mw, mh, slug, E(alt), dw, dh, E(title), items))
        shape = '' if (dh, mh) == (1036, 1170) else ' style="--d:%d/%d;--m:%d/%d"' % (dw, dh, mw, mh)
        surf = '<div class="surf img"%s>%s</div>' % (shape, inner)
    else:
        surf = '<div class="surf"><p class="bt">%s</p>%s<ol class="bl">%s</ol></div>' % (E(title), pic, items)
    return ('<figure class="board-wrap"><div class="wbf">%s'
            '<div class="tray"></div><img class="emma" src="/learn/assets/emma-board.webp" alt="Emma, the Chalkline AI tutor" width="360" height="518"></div>'
            '<div class="wbbar"><a class="talk" href="%s"><span aria-hidden="true">▶</span> %s</a>'
            '<a class="wbask" href="%s"><span class="pin">%s</span><span class="go" aria-hidden="true">➤</span></a></div>'
            '<figcaption>%s</figcaption></figure>' % (surf, E(href), E(cta), E(href), E(ask), note))


def board(t):
    """The topic's key lines, on the app's whiteboard."""
    pic = ''
    if t.get('board_img') == 'heart':
        pic = '<img class="bpic" src="/learn/assets/heart.svg" alt="Labelled diagram of the human heart" width="160" height="210">'
    return wb(t['name'], t['board'], learn_link(t), 'Learn this with Emma', 'Free · Emma teaches it live on the whiteboard, at your pace',
              'Ask Emma about %s…' % (t['name'] if t['name'][:2].isupper() or t['name'].split()[0] in ('Newton\'s', 'Ohm\'s', 'Pythagoras\'') else t['name'][0].lower() + t['name'][1:]), pic, t['slug'])


def film(v):
    """A short lesson on film: the tall version on phones. Nothing loads until play is pressed."""
    return ('<section class="film"><h2>%s</h2><video id="film" controls playsinline preload="none" poster="%s.jpg" src="%s.mp4" width="1440" height="726" aria-label="%s"></video>'
            '<script>if(matchMedia("(max-width:640px)").matches){var f=document.getElementById("film");f.width=780;f.height=1290;f.poster="%s.webp";f.src="%s.mp4"}</script>'
            '<details><summary>Read what Emma says</summary><div>%s</div></details></section>') % (
            E(v['heading']), v['wide'], v['wide'], E(v['name']), v['phone'], v['phone'], ''.join('<p>%s</p>' % E(x) for x in v['script']))


def page(t, by_slug):
    url = '%s/learn/%s/' % (SITE, t['slug'])
    title = '%s | Chalkline' % t['seo_title']
    if len(title) > 70:
        title = t['seo_title']
    desc = '%s: %s' % (t['lvl'], t['desc'])
    if not t['lvl'] or len(desc) > 165:   # the level is in the title anyway; keep the snippet from being cut off
        desc = t['desc']
    faqs = t.get('faqs', [])
    schema = {'@context': 'https://schema.org', '@graph': [
        {'@type': 'LearningResource', 'name': t['title'], 'description': t['desc'], 'url': url, 'inLanguage': 'en',
         'learningResourceType': 'Explanation', 'educationalLevel': t['level'],
         'about': {'@type': 'Thing', 'name': t['name']}, 'isPartOf': {'@type': 'WebSite', 'name': 'Chalkline', 'url': SITE + '/'},
         'publisher': {'@type': 'Organization', 'name': 'Chalkline', 'url': SITE + '/', 'logo': SITE + '/icon-512.png'},
         'dateModified': '%%DATE%%'},
        {'@type': 'BreadcrumbList', 'itemListElement': [
            {'@type': 'ListItem', 'position': 1, 'name': 'Topics', 'item': SITE + '/learn/'},
            {'@type': 'ListItem', 'position': 2, 'name': t['subject'], 'item': '%s/learn/%s/' % (SITE, t['subject'].lower())},
            {'@type': 'ListItem', 'position': 3, 'name': t['name'], 'item': url}]}]}
    if faqs:
        schema['@graph'].append({'@type': 'FAQPage', 'mainEntity': [
            {'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': strip(a)}} for q, a in faqs]})
    if t.get('film'):
        v = t['film']
        schema['@graph'].append({'@type': 'VideoObject', 'name': v['name'], 'description': v['desc'], 'thumbnailUrl': [SITE + v['wide'] + '.jpg'],
                                 'uploadDate': v['date'], 'duration': v['length'], 'contentUrl': SITE + v['wide'] + '.mp4', 'transcript': ' '.join(v['script'])})
    h = HEAD.format(title=E(title), desc=E(desc), url=url, ogtitle=E(t['title']), site=SITE,
                    schema=json.dumps(schema, ensure_ascii=False).replace('</', '<\\/'))
    badge = ''.join('<span>%s</span>' % x for x in ([t['lvl']] if t['lvl'] else []) + ['Exam-style questions with answers'])
    body = ['<main class="art" style="--c:%s">' % t['colour'],
            '<p class="crumb"><a href="/learn/">Topics</a> › <a href="/learn/%s/">%s %s</a></p>' % (t['subject'].lower(), t['emoji'], t['subject']),
            '<p class="lvl">%s</p>' % badge,
            '<h1>%s</h1>' % E(t['title']), '<p class="lede">%s</p>' % t['lede'], board(t)]
    if t.get('points'):
        body.append('<section class="keys"><h2>Key points</h2><ul>%s</ul></section>' % ''.join('<li>%s</li>' % p for p in t['points']))
    for hd, content in t['sections']:
        if t.get('film') and hd == t['film']['before']:
            body.append(film(t['film']))
        body.append('<section><h2>%s</h2>%s</section>' % (E(hd), stack(content)))
    if t['exam']:
        body.append('<section class="exam"><h2>Exam-style questions</h2><p>Try each one on paper first, then open the answer to mark it.</p>%s</section>' % ''.join(
            '<details><summary><b>%d.</b> %s <span class="mk">[%d mark%s]</span></summary><div><p>%s</p></div></details>' % (i + 1, E(q), m, '' if m == 1 else 's', a)
            for i, (q, m, a) in enumerate(t['exam'])))
    if faqs:
        body.append('<section class="faq"><h2>Common questions</h2>%s</section>' % ''.join(
            '<details><summary>%s</summary><div>%s</div></details>' % (E(q), a) for q, a in faqs))
    body.append('<section class="end"><h2>Still not clicking?</h2><p>Emma can teach you %s one-on-one on a live whiteboard: she draws it out, checks you understand, '
                'and slows down where you need it.</p><a class="cta" href="%s">▶ Learn this with Emma</a></section>' % (E(t['name']), E(learn_link(t))))
    rel = [by_slug[r] for r in t.get('related', [])]
    back = [x for x in by_slug.values() if t['slug'] in x.get('related', []) and x not in rel and x is not t]   # pages that point here get a link back
    rel = (rel + sorted(back, key=lambda x: (x['subject'] != t['subject'], x['name'])))[:5]
    if rel:
        body.append('<section class="rel"><h2>Related topics</h2><div class="cards">%s</div></section>' % ''.join(card(r) for r in rel))
    body.append('</main>')
    credit = 'Heart illustration: Servier Medical Art, CC BY 3.0. ' if t.get('board_img') == 'heart' else ''
    return h + '\n'.join(body) + foot(credit)


def strip(a):
    import re
    return re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', '', a)).strip()


def card(t):
    return '<a class="card" href="/learn/%s/" style="--c:%s"><span class="cs">%s %s</span><b>%s</b><span class="cd">%s</span></a>' % (
        t['slug'], t['colour'], t['emoji'], t['subject'], E(t['name']), E(t['card']))


def hub(topics):
    url = SITE + '/learn/'
    desc = 'Free, clear explanations of the most-searched biology, chemistry, physics, maths and economics topics, each with a live AI whiteboard lesson.'
    schema = {'@context': 'https://schema.org', '@type': 'CollectionPage', 'name': 'Study topics explained', 'url': url, 'description': desc,
              'hasPart': [{'@type': 'LearningResource', 'name': t['title'], 'url': '%s/learn/%s/' % (SITE, t['slug'])} for t in topics]}
    h = HEAD.format(title='Free study topics explained: science, maths and economics | Chalkline', desc=E(desc), url=url,
                    ogtitle='Study topics explained, with a live AI tutor', site=SITE, schema=json.dumps(schema, ensure_ascii=False).replace('</', '<\\/'))
    parts = ['<main class="art hub"><h1>Study topics, explained</h1><p class="lede">Clear explanations of the topics students look up most. '
             'Read the summary, then let Emma teach it to you on a live whiteboard, at your pace.</p>']
    for mod, name, col, emo in SUBJECTS:
        ts = [t for t in topics if t['subject'] == name]
        parts.append('<section id="%s" class="subj" style="--c:%s"><h2><a href="/learn/%s/">%s %s</a></h2><div class="cards">%s</div></section>' % (
            name.lower(), col, name.lower(), emo, name, ''.join(card(t) for t in ts)))
    parts.append('<section class="end"><h2>Can\'t see your topic?</h2><p>Emma can teach almost anything: type any topic, upload your notes or snap a photo of a question.</p>'
                 '<a class="cta" href="/">▶ Open Chalkline</a></section></main>')
    return h + '\n'.join(parts) + foot()


def subject_page(name, col, emo, topics):
    slug = name.lower()
    url = '%s/learn/%s/' % (SITE, slug)
    ts = [t for t in topics if t['subject'] == name]
    def lc(n):   # sentence case inside a list, keeping names and acronyms (Newton's laws, GDP, DNA replication)
        w = n.split()[0]
        return n if (w.isupper() or "'" in w or w in ('Pythagoras', 'Newton', 'Ohm')) else n[0].lower() + n[1:]
    names = [lc(t['name']) for t in ts[:3]]
    desc = 'Free %s revision notes: %s and more, with worked examples and a live AI whiteboard lesson.' % (
        name.lower(), ', '.join(names[:-1]) + ' and ' + names[-1] if len(names) > 1 else names[0])
    if len(desc) > 300:
        desc = desc[:297].rsplit(' ', 1)[0] + '...'
    schema = {'@context': 'https://schema.org', '@graph': [
        {'@type': 'CollectionPage', 'name': '%s topics explained' % name, 'url': url, 'description': desc,
         'hasPart': [{'@type': 'LearningResource', 'name': t['title'], 'url': '%s/learn/%s/' % (SITE, t['slug'])} for t in ts]},
        {'@type': 'BreadcrumbList', 'itemListElement': [
            {'@type': 'ListItem', 'position': 1, 'name': 'Topics', 'item': SITE + '/learn/'},
            {'@type': 'ListItem', 'position': 2, 'name': name, 'item': url}]}]}
    h = HEAD.format(title='%s topics explained: free revision notes | Chalkline' % name, desc=E(desc), url=url,
                    ogtitle='%s topics explained' % name, site=SITE, schema=json.dumps(schema, ensure_ascii=False).replace('</', '<\\/'))
    parts = ['<main class="art hub" style="--c:%s"><p class="crumb"><a href="/learn/">Topics</a> › %s %s</p>' % (col, emo, name),
             '<h1>%s topics, explained</h1><p class="lede">%s</p>' % (name, SUBJECT_INTRO[name]),
             '<section class="subj"><div class="cards">%s</div></section>' % ''.join(card(t) for t in ts),
             '<section class="end"><h2>Learn any %s topic with Emma</h2><p>Can\'t see yours? Emma can teach almost any %s topic on a live whiteboard: type it in, '
             'upload your notes or snap a photo of a question.</p><a class="cta" href="/">▶ Open Chalkline</a></section>' % (name.lower(), name.lower()),
             '<section class="rel"><h2>Other subjects</h2><div class="pills">%s</div></section></main>' % ''.join(
                 '<a class="pill" href="/learn/%s/">%s %s</a>' % (n.lower(), e, n) for _, n, _, e in SUBJECTS if n != name)]
    return h + '\n'.join(parts) + foot()


def feature_fig(f):
    return wb(f['nav'], [E(l) for l in f['board']], '/', 'Try Chalkline', 'No credit card · works in your browser', 'Ask Emma anything…', slug=f['slug'])


READ = {   # articles shown at the end of a feature page, when others fit better than the three blog posts
    'ai-exam-preparation': ['how-to-study-for-exams', 'how-to-study-for-an-exam-in-one-day', 'spaced-repetition-schedule'],
    'study-planner': ['revision-timetable', 'how-to-study-for-exams', 'spaced-repetition-schedule'],
    'ai-flashcard-maker': ['spaced-repetition-schedule', 'active-recall', 'anki-vs-quizlet'],
    'ai-quiz-generator': ['active-recall', 'how-to-study-for-exams', 'blurting-method'],
    'ai-math-tutor': ['worked-examples', 'how-to-study-maths', 'best-ai-for-maths'],
    'ai-maths-tutor': ['worked-examples', 'how-to-study-maths', 'best-ai-for-maths'],
    'ai-study-tools': ['how-to-study-with-ai', 'best-ai-for-studying', 'active-recall'],
    'note-taking-app': ['draw-to-remember', 'blurting-method', 'active-recall'],
}


def feature_page(f, topics=()):
    from features import FEATURES
    url = '%s/%s/' % (SITE, f['slug'])
    faqs = f.get('faqs', [])
    graph = [{'@type': 'WebPage', 'name': f['title'], 'url': url, 'description': f['desc'], 'inLanguage': 'en', 'dateModified': '%%DATE%%',
              'isPartOf': {'@type': 'WebSite', 'name': 'Chalkline', 'url': SITE + '/'},
              'about': {'@type': 'SoftwareApplication', 'name': 'Chalkline', 'url': SITE + '/', 'applicationCategory': 'EducationalApplication',
                        'operatingSystem': 'Web browser (iPad, Windows, Mac, Chromebook, Android)',
                        'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'USD', 'description': 'Free plan'}}},
             {'@type': 'BreadcrumbList', 'itemListElement': [{'@type': 'ListItem', 'position': i + 1, 'name': n, 'item': u} for i, (n, u) in enumerate(
                 [('Chalkline', SITE + '/')] + ([] if f.get('hub') else [('AI study tools', SITE + '/ai-study-tools/')]) + [(f['nav'], url)])]}]
    v = f.get('video')
    if v:   # (heading, description, file in /press/, length, upload date); the still is learn/assets/sample-lesson.webp
        graph.append({'@type': 'VideoObject', 'name': v[0], 'description': v[1], 'contentUrl': '%s/press/%s' % (SITE, v[2]), 'thumbnailUrl': SITE + '/learn/assets/sample-lesson.webp',
                      'duration': v[3], 'uploadDate': v[4] + 'T12:00:00+02:00'})
    if faqs:
        graph.append({'@type': 'FAQPage', 'mainEntity': [
            {'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': strip(a)}} for q, a in faqs]})
    h = HEAD.format(title=E(f['seo_title']), desc=E(f['desc']), url=url, ogtitle=E(f['title']), site=SITE,
                    schema=json.dumps({'@context': 'https://schema.org', '@graph': graph}, ensure_ascii=False).replace('</', '<\\/'))
    h = h.replace('<meta property="og:type" content="article">', '<meta property="og:type" content="website">')
    if os.path.exists(os.path.join(ROOT, 'learn', 'boards', 'og', f['slug'] + '.jpg')):   # its own picture when the link is shared
        h = h.replace(SITE + '/og-image.jpg', '%s/learn/boards/og/%s.jpg' % (SITE, f['slug']))
    if f.get('pair'):   # the same subject written for US and Canadian students, and for UK, Australian and other students
        us, uk = ('%s/%s/' % (SITE, x) for x in ((f['slug'], f['pair']) if f['lang'] == 'en-US' else (f['pair'], f['slug'])))
        alt = ''.join('<link rel="alternate" hreflang="%s" href="%s">\n' % x for x in [('en-US', us), ('en-CA', us), ('en-GB', uk), ('en-AU', uk), ('en', uk), ('x-default', uk)])
        h = h.replace('<html lang="en">', '<html lang="%s">' % f['lang']).replace('<meta name="theme-color"', alt + '<meta name="theme-color"', 1)
    crumb = '<nav class="crumb" aria-label="Breadcrumb"><a href="/">Chalkline</a> › %s%s</nav>' % ('' if f.get('hub') else '<a href="/ai-study-tools/">AI study tools</a> › ', E(f['nav']))
    body = ['<main class="art feat">', crumb, '<h1>%s</h1>' % E(f['title']), '<p class="lede">%s</p>' % f['lede'], feature_fig(f)]
    if v:
        body.append('<section><h2>Watch a one-minute lesson</h2><p>A nerve cell firing, drawn and explained. We made this sample to show how a lesson looks.</p>'
                    '<video class="vid" controls preload="none" playsinline poster="/learn/assets/sample-lesson.webp" width="1920" height="1080" aria-label="%s"><source src="/press/%s" type="video/mp4"></video></section>' % (E(v[1]), v[2]))
    if f.get('film'):
        body.append(film(asked.FILM[f['film']]))
    for hd, content in f['sections']:
        body.append('<section><h2>%s</h2>%s</section>' % (E(hd), stack(content)))
    if faqs:
        body.append('<section class="faq"><h2>Common questions</h2>%s</section>' % ''.join(
            '<details><summary>%s</summary><div>%s</div></details>' % (E(q), a) for q, a in faqs))
    if f.get('topics'):
        k = f['topics']
        ts = [t for t in topics if t['subject'] == k or (k in ('GCSE', 'A level') and k.lower() in t['lvl'].lower())]
        if ts:
            body.append('<section class="rel"><h2>%s</h2><div class="cards">%s</div></section>' % (E(f.get('topics_title') or k + ' topics explained'), ''.join(card(t) for t in ts[:9])))
    body.append('<section class="end"><h2>Start learning free</h2><p>No credit card. Just you, Emma and a blank whiteboard.</p><a class="cta" href="/">▶ Try Chalkline</a></section>')
    rd = f.get('read') or READ.get(f['slug'], ['how-to-study-with-ai', 'worked-examples', 'draw-to-remember'])
    by = {g['slug']: g for g in articles()}
    body.append('<section class="rel"><h2>Worth reading</h2><div class="cards">%s</div></section>' % ''.join(guide_card(by[x]) for x in rd))
    others = [x for x in FEATURES if x['slug'] != f['slug']]
    body.append('<section class="rel"><h2>More in Chalkline</h2><div class="pills">%s<a class="pill" href="/pricing/">Pricing</a><a class="pill" href="/learn/">Study topics</a><a class="pill" href="/blog/">Blog</a></div></section>' % ''.join(
        '<a class="pill" href="/%s/">%s</a>' % (x['slug'], E(x['nav'])) for x in others))
    body.append('</main>')
    return h + '\n'.join(body) + foot()


GUIDE_KIND = {'study': ('How to study', '#2563EB'), 'matric': ('Matric (South Africa)', '#B45309'), 'compare': ('Comparisons', '#9333EA'), 'blog': ('Study blog', '#0F766E')}


def guides():
    from guides_study import GUIDES as a
    from guides_compare import GUIDES as b
    from guides_matric import GUIDES as c
    return a + c + b


def posts():
    from blog import POSTS
    return POSTS


def articles():
    return guides() + posts()


def guide_card(g):
    k, col = GUIDE_KIND[g['kind']]
    return '<a class="card" href="/%s/%s/" style="--c:%s"><span class="cs">%s</span><b>%s</b><span class="cd">%s</span></a>' % (g.get('base', 'guides'), g['slug'], col, k, E(g['nav']), E(g['card']))


def guide_board(g):
    """The words on the guide's board (boards.py), for the picture's alt text and for screen readers."""
    import boards
    title, lines = g['nav'], []
    for c in boards.G[g['slug']]:
        if c['op'] == 'add_title': title = c['text']
        elif c['op'] == 'add_table': lines += [': '.join(x for x in row if x) for row in c['rows'][1:]]
        elif c['op'] == 'add_note': lines.append(re.sub(r'^\d+\. ', '', c['lines'][0]) + ': ' + ', '.join(x[2:] for x in c['lines'][1:]))
        elif c['op'] == 'add_flow': lines += c['nodes']
        elif c['op'] == 'add_diagram': lines += ['%s: %s' % (e['date'], e['title']) for e in c.get('events', [])]
        elif c['op'] == 'add_chart':
            sr = c.get('series') or [{'name': '', 'values': c['values']}]
            lines.append(c['title'] + ': ' + '; '.join((x['name'] + ' ' if x['name'] else '') + ', '.join('%s %s' % (k, v) for k, v in zip(c['cats'], x['values'])) for x in sr))
        elif c['op'] == 'add_callout': lines += c['lines']
    return title, [E(x) for x in lines]


def stack(c):
    """Wide tables become a stack of cards on phones (learn.css .stack): each cell carries its column heading."""
    def one(m):
        t = m[0]
        heads = [strip(x) for x in re.findall(r'<th>(.*?)</th>', t)]
        if len(heads) < 4:
            return t
        def row(r):
            it = iter(heads)
            return re.sub(r'<td>', lambda _: '<td data-l="%s">' % E(next(it)), r[0])
        return re.sub(r'<tr><td>.*?</tr>', row, t, flags=re.S).replace('<table>', '<table class="stack">')
    return re.sub(r'<table>.*?</table>', one, c, flags=re.S)


def guide_page(g):
    by = {x['slug']: x for x in articles()}
    base = g.get('base', 'guides')
    kind, col = GUIDE_KIND[g['kind']]
    path = '%s/%s/' % (base, g['slug'])
    url = '%s/%s' % (SITE, path)
    pic = '%s/learn/boards/og/%s.jpg' % (SITE, g['slug'])
    org = {'@type': 'Organization', 'name': 'Chalkline', 'url': SITE + '/', 'logo': SITE + '/icon-512.png'}
    text = ' '.join([g['lede']] + g['answer'] + [c for _, c in g['sections']] + [a for _, a in g['faqs']])
    words = len(strip(text).split())
    schema = {'@context': 'https://schema.org', '@graph': [
        {'@type': 'BlogPosting' if base == 'blog' else 'Article', 'headline': g['title'], 'description': g['desc'], 'url': url, 'mainEntityOfPage': url, 'image': pic, 'inLanguage': 'en',
         'wordCount': words, 'datePublished': g.get('published', '2026-12-23'), 'dateModified': '%%DATE%%', 'author': org, 'publisher': org,
         'citation': [u for _, u in g['sources']], 'isPartOf': {'@type': 'WebSite', 'name': 'Chalkline', 'url': SITE + '/'}},
        {'@type': 'BreadcrumbList', 'itemListElement': [
            {'@type': 'ListItem', 'position': 1, 'name': base.capitalize(), 'item': '%s/%s/' % (SITE, base)},
            {'@type': 'ListItem', 'position': 2, 'name': g['nav'], 'item': url}]},
        {'@type': 'FAQPage', 'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': strip(a)}} for q, a in g['faqs']]}]}
    h = HEAD.format(title=E(g['seo_title']), desc=E(g['desc']), url=url, ogtitle=E(g['title']), site=SITE, schema=json.dumps(schema, ensure_ascii=False).replace('</', '<\\/'))
    h = h.replace(SITE + '/og-image.jpg', pic)
    title, lines = guide_board(g)
    body = ['<main class="art guide" style="--c:%s">' % col, '<nav class="crumb" aria-label="Breadcrumb"><a href="/%s/">%s</a> › %s</nav>' % (base, base.capitalize(), E(g['nav']) if base == 'blog' else kind),
            '<h1>%s</h1>' % E(g['title']), '<p class="lede">%s</p>' % g['lede'],
            '<p class="by">By the Chalkline team · Updated <time datetime="%%%%DATE%%%%">%%%%DATEH%%%%</time> · %d min read</p>' % max(2, round(words / 220))]
    if g['kind'] == 'compare':
        body.append('<p class="own"><b>Who wrote this:</b> we make Chalkline, which is one of the tools below. We compared published features and prices, and we say where another tool is the better choice.</p>')
    body.append('<section class="keys"><h2>The short answer</h2><ul>%s</ul></section>' % ''.join('<li>%s</li>' % x for x in g['answer']))
    body.append(wb(title, lines, '/', 'Try it with Emma', 'Free to start · drawn on the Chalkline whiteboard', 'Ask Emma anything…', slug=g['slug']))
    for hd, c in g['sections']:
        body.append('<section><h2>%s</h2>%s</section>' % (E(hd), stack(c)))
    body.append('<section class="faq"><h2>Common questions</h2>%s</section>' % ''.join('<details><summary>%s</summary><div>%s</div></details>' % (E(q), a) for q, a in g['faqs']))
    body.append('<section class="end"><h2>%s</h2><p>%s</p><a class="cta" href="/">▶ Try Chalkline</a></section>' % (E(g['end'][0]), g['end'][1]))
    body.append('<section class="src"><h2>Sources</h2><ul>%s</ul></section>' % ''.join('<li><a href="%s" rel="noopener">%s</a></li>' % (E(u), E(n)) for n, u in g['sources']))
    body.append('<section class="rel"><h2>Read next</h2><div class="cards">%s</div></section></main>' % ''.join(guide_card(by[x]) for x in g['related']))
    return h + '\n'.join(body) + foot()


def guides_hub():
    gs = guides()
    url = SITE + '/guides/'
    desc = 'Clear study guides and honest comparisons: how to study for exams, active recall, spaced repetition, matric Maths and Science, and which study apps are worth it.'
    schema = {'@context': 'https://schema.org', '@type': 'CollectionPage', 'name': 'Study guides', 'url': url, 'description': desc,
              'hasPart': [{'@type': 'Article', 'headline': g['title'], 'url': '%s/guides/%s/' % (SITE, g['slug'])} for g in gs]}
    h = HEAD.format(title='Study Guides: How to Study, and Which Tools Are Worth It | Chalkline', desc=E(desc), url=url, ogtitle='Study guides that get to the point', site=SITE,
                    schema=json.dumps(schema, ensure_ascii=False).replace('</', '<\\/'))
    parts = ['<main class="art hub"><h1>Study guides that get to the point</h1><p class="lede">How to study so it sticks, and which tools are worth your time. Short answers first, with links to the research.</p>']
    for k in ('study', 'matric', 'compare'):
        name, col = GUIDE_KIND[k]
        parts.append('<section class="subj" style="--c:%s"><h2>%s</h2><div class="cards">%s</div></section>' % (col, name, ''.join(guide_card(g) for g in gs if g['kind'] == k)))
    parts.append('<section class="end"><h2>Looking for a topic?</h2><p>We also explain over 50 biology, chemistry, physics, maths and economics topics, with diagrams and exam-style questions.</p><a class="cta" href="/learn/">See all topics</a></section>')
    parts.append('<section class="subj" style="--c:%s"><h2><a href="/blog/">From the blog</a></h2><div class="cards">%s</div></section></main>' % (GUIDE_KIND['blog'][1], ''.join(guide_card(g) for g in posts())))
    return h + '\n'.join(parts) + foot()


def blog_hub():
    ps = sorted(posts(), key=lambda g: g['published'], reverse=True)
    url = SITE + '/blog/'
    desc = 'Practical articles on learning: how to study with AI, how to get from worked examples to exam questions, and how to make things stick. With the research linked.'
    schema = {'@context': 'https://schema.org', '@graph': [
        {'@type': 'Blog', 'name': 'The Chalkline blog', 'url': url, 'description': desc, 'inLanguage': 'en', 'publisher': {'@type': 'Organization', 'name': 'Chalkline', 'url': SITE + '/', 'logo': SITE + '/icon-512.png'},
         'blogPost': [{'@type': 'BlogPosting', 'headline': g['title'], 'url': '%s/blog/%s/' % (SITE, g['slug']), 'datePublished': g['published']} for g in ps]},
        {'@type': 'BreadcrumbList', 'itemListElement': [{'@type': 'ListItem', 'position': 1, 'name': 'Chalkline', 'item': SITE + '/'}, {'@type': 'ListItem', 'position': 2, 'name': 'Blog', 'item': url}]}]}
    h = HEAD.format(title='Study Blog: Learn Faster, Remember Longer | Chalkline', desc=E(desc), url=url, ogtitle='The Chalkline study blog', site=SITE,
                    schema=json.dumps(schema, ensure_ascii=False).replace('</', '<\\/'))
    h = h.replace('<meta property="og:type" content="article">', '<meta property="og:type" content="website">')
    gs = {g['slug']: g for g in guides()}
    parts = ['<main class="art hub"><nav class="crumb" aria-label="Breadcrumb"><a href="/">Chalkline</a> › Blog</nav><h1>The Chalkline study blog</h1>'
             '<p class="lede">Ways to learn that hold up when you check the research, with examples you can try tonight.</p>',
             '<section class="subj" style="--c:%s"><h2>Latest</h2><div class="cards">%s</div></section>' % (GUIDE_KIND['blog'][1], ''.join(guide_card(g) for g in ps)),
             '<section class="subj" style="--c:%s"><h2><a href="/guides/">Study guides</a></h2><div class="cards">%s</div></section>' % (GUIDE_KIND['study'][1], ''.join(
                 guide_card(gs[x]) for x in ('how-to-study-for-exams', 'active-recall', 'spaced-repetition-schedule', 'best-ai-for-studying'))),
             '<section class="end"><h2>Rather be taught?</h2><p>Pick any topic and Emma teaches it on a live whiteboard, one step at a time.</p><a class="cta" href="/">▶ Try Chalkline</a></section></main>']
    return h + '\n'.join(parts) + foot()


ABOUT = '''<p class="lede">Chalkline is an AI tutor that teaches on a whiteboard. You ask about a topic, and Emma draws it out step by step while she explains it.</p>
<section><h2>Why we built it</h2><p>Chalkline was started by a university student who was looking for a more interactive way to learn, and one app for all their school work. So it is built around a whiteboard you can interrupt, with your notes, quizzes and flashcards next to it.</p></section>
<section><h2>What it does</h2><ul><li><a href="/ai-whiteboard-tutor/">Whiteboard lessons</a> on almost any topic, which you can interrupt</li><li><a href="/ai-quiz-generator/">Quizzes and exam-style papers</a>, marked with explanations</li><li><a href="/ai-flashcard-maker/">Flashcards</a> that come back when you need them</li><li><a href="/note-taking-app/">Handwritten notes</a> and a <a href="/study-planner/">study plan</a></li></ul></section>
<section><h2>What to know about the AI</h2><p>Emma is an AI, not a person, and she can be wrong. Check anything important against your textbook, your teacher or a mark scheme. Chalkline is not connected to any exam board or school.</p></section>
<section><h2>How we write our guides</h2><p>When a page says what research found, it links to the study and says where the study falls short. When we compare Chalkline with other apps, we say so at the top, and we say when another app is the better choice.</p></section>
<section><h2>Talk to us</h2><p>Found a mistake, or have an idea? Write to <a href="mailto:hello@chalklinestudy.com">hello@chalklinestudy.com</a>.</p></section>'''


def plain_page(slug, name, title, desc, inner, kind='WebPage'):
    url = '%s/%s/' % (SITE, slug)
    schema = {'@context': 'https://schema.org', '@graph': [
        {'@type': kind, 'name': name, 'url': url, 'description': desc, 'inLanguage': 'en', 'dateModified': '%%DATE%%', 'isPartOf': {'@type': 'WebSite', 'name': 'Chalkline', 'url': SITE + '/'},
         'publisher': {'@type': 'Organization', 'name': 'Chalkline', 'url': SITE + '/', 'logo': SITE + '/icon-512.png', 'email': 'hello@chalklinestudy.com'}},
        {'@type': 'BreadcrumbList', 'itemListElement': [{'@type': 'ListItem', 'position': 1, 'name': 'Chalkline', 'item': SITE + '/'}, {'@type': 'ListItem', 'position': 2, 'name': name, 'item': url}]}]}
    h = HEAD.format(title=E(title), desc=E(desc), url=url, ogtitle=E(name), site=SITE, schema=json.dumps(schema, ensure_ascii=False).replace('</', '<\\/'))
    h = h.replace('<meta property="og:type" content="article">', '<meta property="og:type" content="website">')
    return h + '<main class="art feat"><nav class="crumb" aria-label="Breadcrumb"><a href="/">Chalkline</a> › %s</nav><h1>%s</h1>%s</main>' % (E(name), E(name), inner) + foot()


def legal(which):
    """The Privacy Policy or Terms text, taken from the box in index.html so there is one copy to keep up to date."""
    s = open(os.path.join(ROOT, 'index.html')).read()
    m = re.search(r'<div id="ld-legal-%s" class="ld-legal-panel"[^>]*>(.*?)\n      </div>' % which, s, re.S)
    t = re.sub(r'\s*<h2>.*?</h2>', '', m[1], count=1, flags=re.S)
    t = re.sub(r'<(/?)h3>', r'<\1h2>', t).replace('<p class="ld-legal-updated">', '<p class="by">')
    if len(strip(t)) < 3000 or '<div' in t:
        sys.exit('Could not read the %s text from index.html' % which)
    return re.sub(r'\n\s*', '\n', t)


def moved_page(new):
    """Left at a page's old address. GitHub Pages cannot send a 301; Google treats an instant refresh as a permanent redirect."""
    return ('<!DOCTYPE html>\n<html lang="en"><head><meta charset="UTF-8"><title>This page has moved | Chalkline</title>\n<link rel="canonical" href="%s/%s/">\n'
            '<meta http-equiv="refresh" content="0; url=/%s/">\n<meta name="viewport" content="width=device-width, initial-scale=1"></head>\n'
            '<body><p>This page has moved to <a href="/%s/">chalklinestudy.com/%s/</a>.</p></body></html>\n') % (SITE, new, new, new, new)


def pricing_page(pr):
    url = '%s/%s/' % (SITE, pr['slug'])
    offers = []
    for name, price, per, _ in pr['plans']:
        offers.append({'@type': 'Offer', 'name': 'Chalkline ' + name, 'price': price.lstrip('$'), 'priceCurrency': 'USD', 'description': per})
    graph = [{'@type': 'WebPage', 'name': pr['title'], 'url': url, 'description': pr['desc'], 'dateModified': '%%DATE%%',
              'about': {'@type': 'SoftwareApplication', 'name': 'Chalkline', 'url': SITE + '/', 'applicationCategory': 'EducationalApplication',
                        'operatingSystem': 'Web browser', 'offers': offers}},
             {'@type': 'FAQPage', 'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': strip(a)}} for q, a in pr['faqs']]}]
    h = HEAD.format(title=E(pr['seo_title']), desc=E(pr['desc']), url=url, ogtitle=E(pr['title']), site=SITE,
                    schema=json.dumps({'@context': 'https://schema.org', '@graph': graph}, ensure_ascii=False).replace('</', '<\\/'))
    h = h.replace('<meta property="og:type" content="article">', '<meta property="og:type" content="website">')
    cards = ''.join('<div class="plan%s"><h2>%s</h2><p class="price"><b>%s</b> <span>%s</span></p><ul>%s</ul><a class="cta" href="/">%s</a></div>' % (
        ' pop' if name == 'Pro' else '', name, price, E(per), ''.join('<li>%s</li>' % E(x) for x in feats), 'Start free' if name == 'Free' else 'Get ' + name)
        for name, price, per, feats in pr['plans'])
    body = ['<main class="art feat wide"><h1>%s</h1><p class="lede">%s</p>' % (E(pr['title']), pr['lede']), '<div class="plans">%s</div>' % cards,
            '<p class="note">Prices in US dollars. Paid plans renew automatically until cancelled; cancel any time.</p>',
            '<section class="faq"><h2>Common questions</h2>%s</section>' % ''.join('<details><summary>%s</summary><div>%s</div></details>' % (E(q), a) for q, a in pr['faqs']),
            '</main>']
    return h + '\n'.join(body) + foot()


def not_found():
    h = HEAD.format(title='Page not found | Chalkline', desc='This page does not exist.', url=SITE + '/404.html', ogtitle='Page not found', site=SITE,
                    schema='{}').replace('<meta name="robots" content="index, follow, max-image-preview:large">', '<meta name="robots" content="noindex">')
    h = h.replace('<link rel="canonical" href="%s/404.html">\n' % SITE, '')
    body = ('<main class="art hub"><h1>That page isn\'t on the board</h1><p class="lede">The link may be old or mistyped. Try one of these instead:</p>'
            '<div class="pills"><a class="pill" href="/">Open Chalkline</a><a class="pill" href="/learn/">Study topics</a><a class="pill" href="/guides/">Study guides</a><a class="pill" href="/ai-tutor/">AI tutor</a><a class="pill" href="/pricing/">Pricing</a></div></main>')
    return h + body + foot()


def llms_txt(topics):
    from features import FEATURES
    out = ['# Chalkline', '',
           '> Chalkline is an AI tutor on a live whiteboard plus a handwritten note-taking app. Emma, the AI tutor, teaches any topic one-on-one, '
           'drawing diagrams, graphs and working step by step while she explains out loud. It also makes quizzes, exam papers and spaced-repetition '
           'flashcards, builds study plans from a syllabus, and lets students take notes and annotate PDFs with a stylus. It runs in the browser and is free to start.', '',
           '## Product', '- [Chalkline app](%s/): open the app and start a lesson' % SITE]
    out += ['- [%s](%s/%s/): %s' % (f['nav'], SITE, f['slug'], f['desc']) for f in FEATURES]
    from features import PRICING
    out += ['- [Pricing](%s/pricing/): %s' % (SITE, PRICING['desc']), '', '## Study topics', '- [All topics](%s/learn/)' % SITE]
    for _, name, _, _ in SUBJECTS:
        out.append('- [%s](%s/learn/%s/)' % (name, SITE, name.lower()))
        out += ['  - [%s](%s/learn/%s/): %s' % (t['title'], SITE, t['slug'], t['desc']) for t in topics if t['subject'] == name]
    out += ['', '## Study guides', '- [All guides](%s/guides/)' % SITE]
    out += ['- [%s](%s/guides/%s/): %s' % (g['title'], SITE, g['slug'], g['desc']) for g in guides()]
    out += ['', '## Blog', '- [All posts](%s/blog/)' % SITE]
    out += ['- [%s](%s/blog/%s/): %s' % (g['title'], SITE, g['slug'], g['desc']) for g in posts()]
    out += ['', '## Contact', '- [About Chalkline](%s/about/)' % SITE, '- hello@chalklinestudy.com']
    return '\n'.join(out) + '\n'


def stamp(path, html_text, lm):
    """Fills in the page's last-updated date: kept from lastmod.json while the content is unchanged, today when it changed."""
    import hashlib
    # the menu and footer are the same on every page: adding a link there does not make a page's content newer
    own = re.sub(r'<header class="top">.*?</header>|<footer class="foot">.*?</footer>', '', html_text, flags=re.S)
    own = re.sub(r'<script>/\* light or dark.*?</script>\n', '', own, flags=re.S)   # the light/dark script is not content either
    hsh = hashlib.sha256(own.encode()).hexdigest()[:16]
    old = lm.get(path)
    date = old[1] if old and old[0] == hsh else TODAY
    lm[path] = [hsh, date]
    d = datetime.date.fromisoformat(date)
    return html_text.replace('%%DATE%%', date).replace('%%DATEH%%', '%d %s' % (d.day, d.strftime('%B %Y'))), date


def main():
    from features import FEATURES, PRICING
    topics = load()
    by_slug = {t['slug']: t for t in topics}
    lmf = os.path.join(HERE, 'lastmod.json')
    lm = json.load(open(lmf)) if os.path.exists(lmf) else {}
    pages = []   # (path under the site, html, sitemap priority)
    pages.append(('learn/', hub(topics), '0.8'))
    for _, name, col, emo in SUBJECTS:
        pages.append(('learn/%s/' % name.lower(), subject_page(name, col, emo, topics), '0.8'))
    for t in topics:
        pages.append(('learn/%s/' % t['slug'], page(t, by_slug), '0.7'))
    for f in FEATURES:
        pages.append(('%s/' % f['slug'], feature_page(f, topics), '0.9'))
        if len(f['desc']) > 165 or len(f['seo_title']) > 72:
            sys.exit('%s: description or title too long' % f['slug'])
    slugs = [g['slug'] for g in articles()]
    for g in articles():
        if len(g['desc']) > 165 or len(g['seo_title']) > 62 or any(x not in slugs for x in g['related']):
            sys.exit('%s: description or title too long, or a related guide that does not exist' % g['slug'])
        pages.append(('%s/%s/' % (g.get('base', 'guides'), g['slug']), guide_page(g), '0.8'))
    pages.append(('guides/', guides_hub(), '0.8'))
    pages.append(('blog/', blog_hub(), '0.8'))
    pages.append(('pricing/', pricing_page(PRICING), '0.8'))
    pages.append(('about/', plain_page('about', 'About Chalkline', 'About Chalkline: Who We Are and How It Works', 'Why Chalkline was built, what the AI whiteboard tutor does, what to know about the AI, and how to reach us.', ABOUT, 'AboutPage'), '0.5'))
    pages.append(('privacy/', plain_page('privacy', 'Privacy Policy', 'Privacy Policy | Chalkline', 'What Chalkline collects when you use the app, why, who it is shared with, and how to see or delete your data.', legal('privacy')), '0.3'))
    pages.append(('terms/', plain_page('terms', 'Terms of Service', 'Terms of Service | Chalkline', 'The terms for using Chalkline: your account, AI-generated content, acceptable use, plans and billing.', legal('terms')), '0.3'))
    sm = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    home = lm.get('', [None, TODAY])[1]
    sm.append('  <url><loc>%s/</loc><lastmod>%s</lastmod><priority>1.0</priority></url>' % (SITE, home))
    keep = {''}
    for path, text, pri in pages:
        text, date = stamp(path, text, lm)
        keep.add(path)
        d = os.path.join(ROOT, path)
        os.makedirs(d, exist_ok=True)
        open(os.path.join(d, 'index.html'), 'w').write(text)
        sm.append('  <url><loc>%s/%s</loc><lastmod>%s</lastmod><priority>%s</priority></url>' % (SITE, path, date, pri))
    sm.append('</urlset>')
    for f in FEATURES:
        if f.get('moved_from'):
            os.makedirs(os.path.join(ROOT, f['moved_from']), exist_ok=True)
            open(os.path.join(ROOT, f['moved_from'], 'index.html'), 'w').write(moved_page(f['slug']))
    open(os.path.join(ROOT, 'sitemap.xml'), 'w').write('\n'.join(sm) + '\n')
    open(os.path.join(ROOT, '404.html'), 'w').write(not_found())
    open(os.path.join(ROOT, 'llms.txt'), 'w').write(llms_txt(topics))
    lm = {k: v for k, v in lm.items() if k in keep}
    lm.setdefault('', [None, TODAY])
    json.dump(lm, open(lmf, 'w'), indent=0, sort_keys=True)
    print('Built %d topic pages, %d subject pages, %d feature pages, %d guides, the blog, pricing, about, legal, the hub, 404, llms.txt and sitemap.xml' % (
        len(topics), len(SUBJECTS), len(FEATURES), len(guides())))


if __name__ == '__main__':
    main()
