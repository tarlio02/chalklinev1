"""Turns the screenshots from render_boards.js into the pictures the pages use.

  python3 tools/learn/board_images.py <laptop-shots-dir> <phone-shots-dir>

learn/boards/<slug>.webp is the laptop board (1600 x 1036, the app board's 1261 x 816 shape) and learn/boards/<slug>-m.webp
the phone board (764 x 1170, the app's 1145 x 1754 phone shape, cut from the top of the phone screenshot, as the app shows it).
"""
import os, sys
import numpy as np
from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', '..', 'learn', 'boards')


def trim(im, box):
    """Guide boards are cut to their content. box = (left, right, height) of the corner where Emma stands: kept free of writing."""
    a = np.asarray(im).astype(int)
    ink = (np.abs(a - np.array([255, 254, 250])).sum(2) > 60)
    ink[:, :12] = ink[:, -12:] = False
    ink[-12:] = False
    rows = np.nonzero(ink.sum(1) > 1)[0]
    h = int(rows[-1]) + 56
    x0, x1 = int(box[0] * im.width), int(box[1] * im.width)
    while h < im.height and ink[max(0, h - box[2]):h, x0:x1].any():
        h += 8
    return im.crop((0, 0, im.width, min(h, im.height)))


def share(im, path):
    """The picture shown when a guide's link is shared (1200 x 630), with the Chalkline logo in the corner."""
    s = im.crop((0, 0, 1600, 840)).resize((1200, 630), Image.LANCZOS)
    logo = Image.open(os.path.join(HERE, '..', '..', 'icon-192.png')).convert('RGBA').resize((84, 84), Image.LANCZOS)
    s.paste(logo, (1092, 522), logo)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    s.save(path, 'JPEG', quality=86, optimize=False, progressive=True)


TRIM = ('ai-study-tools', 'ai-exam-preparation', 'ai-math-tutor')   # feature boards cut to their writing, like the guides


def main(desk, phone):
    import boards
    os.makedirs(OUT, exist_ok=True)
    n = 0
    for f in sorted(os.listdir(desk)):
        if not f.endswith('.png'):
            continue
        slug = f[:-4]
        im = Image.open(os.path.join(desk, f)).convert('RGB')
        im = im.resize((1600, round(1600 * im.height / im.width)), Image.LANCZOS)
        im = im.crop((0, 0, 1600, 1036)) if im.height >= 1036 else im.resize((1600, 1036), Image.LANCZOS)
        guide = slug in boards.G or slug in TRIM
        if guide:
            share(im, os.path.join(OUT, 'og', slug + '.jpg'))
            im = trim(im, (.84, .985, 290))
        im.save(os.path.join(OUT, slug + '.webp'), 'WEBP', quality=82, method=6)
        p = os.path.join(phone, f)
        if os.path.exists(p):
            m = Image.open(p).convert('RGB')
            m = m.resize((764, round(764 * m.height / m.width)), Image.LANCZOS)
            m = m.crop((0, 0, 764, min(1170, m.height)))
            if m.height < 1170:
                m = m.resize((764, 1170), Image.LANCZOS)
            if guide:
                m = trim(m, (.66, .975, 320))
            m.save(os.path.join(OUT, slug + '-m.webp'), 'WEBP', quality=82, method=6)
        n += 1
    print('wrote', n, 'boards to', os.path.normpath(OUT))


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
