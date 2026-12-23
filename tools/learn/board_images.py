"""Turns the screenshots from render_boards.js into the pictures the pages use.

  python3 tools/learn/board_images.py <laptop-shots-dir> <phone-shots-dir>

learn/boards/<slug>.webp is the laptop board (1600 x 1036, the app board's 1261 x 816 shape) and learn/boards/<slug>-m.webp
the phone board (764 x 1170, the app's 1145 x 1754 phone shape, cut from the top of the phone screenshot, as the app shows it).
"""
import os, sys
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', '..', 'learn', 'boards')


def main(desk, phone):
    os.makedirs(OUT, exist_ok=True)
    n = 0
    for f in sorted(os.listdir(desk)):
        if not f.endswith('.png'):
            continue
        slug = f[:-4]
        im = Image.open(os.path.join(desk, f)).convert('RGB')
        im = im.resize((1600, round(1600 * im.height / im.width)), Image.LANCZOS)
        im = im.crop((0, 0, 1600, 1036)) if im.height >= 1036 else im.resize((1600, 1036), Image.LANCZOS)
        im.save(os.path.join(OUT, slug + '.webp'), 'WEBP', quality=82, method=6)
        p = os.path.join(phone, f)
        if os.path.exists(p):
            m = Image.open(p).convert('RGB')
            m = m.resize((764, round(764 * m.height / m.width)), Image.LANCZOS)
            m = m.crop((0, 0, 764, min(1170, m.height)))
            if m.height < 1170:
                m = m.resize((764, 1170), Image.LANCZOS)
            m.save(os.path.join(OUT, slug + '-m.webp'), 'WEBP', quality=82, method=6)
        n += 1
    print('wrote', n, 'boards to', os.path.normpath(OUT))


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
