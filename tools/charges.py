#!/usr/bin/env python3
"""
Turns the art in art/commons/ (SVG files from Wikimedia Commons, fetched by tools/fetch-art.py)
into the modules in src/seal/charges/, which the renderer presses into wax in any colour.

    python3 -I tools/charges.py

Each source file is reduced to the only things the renderer lets through: groups with a
transform, and paths with their data, a fill role and a stroke width. Colours become roles:
%B the figure itself, %W claws, teeth and eyes, %T a tongue, %K outlines and inner lines.
The game-icons silhouettes are one path each, all %B. Nothing else in a source file survives:
no scripts, styles, links or metadata.

The lion and the eagle are the files Arms uses, reduced the same way (eurth-arms/tools/beasts.py).
"""
import json
import os
import re
import sys
import xml.etree.ElementTree as ET

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'art', 'commons')
OUT = os.path.join(ROOT, 'src', 'seal', 'charges')

# What each colour in the source drawings is.
ROLES = {
    '#f8de00': '%B', '#f8c300': '%B', '#fcdd09': '%B', '#ffff00': '%B',
    '#ffffff': '%W', '#fff': '%W', 'white': '%W',
    # The seal of Kuivaniemi: blue, with its inner lines in a darker blue.
    '#0057f0': '%B', '#003399': '%K',
    '#ff2a2a': '%T', '#ff0000': '%T', '#f00': '%T',
    '#000000': '%K', '#000': '%K',
}

# Parts of a source file that are not the figure: the field and the wavy edge of the arms the
# seal comes from. Left out by id.
SKIP = {
    'seal': {'path1937', 'path1937_0', 'path1937_1'},
}

# Figures that don't fill their file are cropped to their ink, as the silhouettes are.
CROP = {'seal'}

NUMBER = re.compile(r'-\d*\.\d{3,}(?:e-?\d+)?|(?<![0-9.\-])\d*\.\d{3,}(?:e-?\d+)?')
TRANSFORM = re.compile(r'^[\sa-zA-Z0-9.,()\-+e]*$')
PATH = re.compile(r'^[\sMmLlHhVvCcSsQqTtAaZz0-9.,\-+e]*$')
DEFAULT_WIDTH = '2.5'


def tidy(value):
    text = ('%.2f' % float(value)).rstrip('0').rstrip('.')
    return '0' if text in ('-0', '') else text


def style_of(element):
    style = {}
    for part in (element.get('style') or '').split(';'):
        if ':' in part:
            key, value = part.split(':', 1)
            style[key.strip()] = value.strip()
    for key in ('fill', 'stroke', 'stroke-width'):
        if element.get(key) is not None:
            style.setdefault(key, element.get(key))
    return style


def clean_d(d):
    d = re.sub(r'\s+', ' ', (d or '').strip())
    if not d or not PATH.match(d) or len(re.findall(r'[0-9]', d)) < 8:
        return ''
    # Arc flags may be written without spaces, so paths with arcs keep their numbers as they are.
    if not re.search(r'[Aa]', d):
        d = NUMBER.sub(lambda found: ' %s ' % tidy(found.group(0)), d)
        d = re.sub(r'\s+', ' ', d)
        d = re.sub(r'\s*([A-Za-z,])\s*', r'\1', d)
        d = re.sub(r' -', '-', d).strip()
    return d


def convert(element, inherited, warnings, silhouette, skip=frozenset()):
    tag = element.tag.split('}')[-1]
    if element.get('id') in skip:
        return ''
    style = dict(inherited)
    own = style_of(element)
    for key in ('fill', 'stroke', 'stroke-width'):
        if key in own:
            style[key] = own[key]
    if tag in ('svg', 'g'):
        inner = ''.join(convert(child, style, warnings, silhouette, skip) for child in element)
        transform = element.get('transform') if tag == 'g' else None
        if not inner:
            return ''
        if transform:
            if not TRANSFORM.match(transform):
                warnings.append('transform dropped: ' + transform[:40])
                return inner
            return '<g transform="%s">%s</g>' % (re.sub(r'\s+', ' ', transform.strip()), inner)
        return inner
    if tag == 'polygon':
        # A polygon is a closed path through its points.
        points = re.findall(r'-?\d*\.?\d+(?:e-?\d+)?', element.get('points') or '')
        if len(points) < 6:
            return ''
        pairs = ['%s %s' % (points[i], points[i + 1]) for i in range(0, len(points) - 1, 2)]
        raw = 'M' + 'L'.join(pairs) + 'Z'
    elif tag == 'path':
        raw = element.get('d')
    else:
        return ''
    d = clean_d(raw)
    if not d:
        return ''
    attributes = ' d="%s"' % d
    if silhouette:
        return '<path%s fill="%%B"/>' % attributes
    fill = style.get('fill', '#000000').lower()
    if fill != 'none':
        role = ROLES.get(fill)
        grey = re.match(r'^#([0-9a-f]{2})\1\1$', fill)
        if role is None and grey:
            role = '%B' if int(grey.group(1), 16) > 150 else '%K'
        if role is None:
            warnings.append('unknown fill ' + fill)
            role = '%B'
        attributes += ' fill="%s"' % role
    stroke = style.get('stroke', 'none').lower()
    if stroke == 'none':
        attributes += ' stroke="none"'
    else:
        width = tidy(re.sub(r'[a-z]+$', '', style.get('stroke-width', '1')))
        if width != DEFAULT_WIDTH:
            attributes += ' stroke-width="%s"' % width
    transform = element.get('transform')
    if transform:
        if TRANSFORM.match(transform):
            attributes += ' transform="%s"' % re.sub(r'\s+', ' ', transform.strip())
        else:
            warnings.append('transform dropped: ' + transform[:40])
    return '<path%s/>' % attributes


NUM = re.compile(r'\s*,?\s*(-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?)')
FLAG = re.compile(r'\s*,?\s*([01])')
CMD = re.compile(r'\s*([MmLlHhVvCcSsQqTtAaZz])')
ARGS = {'m': 2, 'l': 2, 'h': 1, 'v': 1, 'c': 6, 's': 4, 'q': 4, 't': 2, 'a': 7, 'z': 0}


def ink_box(d):
    """The box a path's points and control points stay within: a little generous, never short."""
    xs, ys = [], []
    x = y = sx = sy = 0.0
    pos = 0
    cmd = None
    while pos < len(d):
        found = CMD.match(d, pos)
        if found:
            cmd = found.group(1)
            pos = found.end()
            if cmd in 'Zz':
                x, y = sx, sy
                continue
        elif not d[pos:].strip():
            break
        c = cmd.lower()
        args = []
        for k in range(ARGS[c]):
            m = (FLAG if c == 'a' and k in (3, 4) else NUM).match(d, pos)
            if not m:
                raise ValueError('cannot read path near: ' + d[pos:pos + 20])
            args.append(float(m.group(1)))
            pos = m.end()
        rel = cmd.islower()
        if c == 'h':
            pts = [((args[0] + x) if rel else args[0], y)]
        elif c == 'v':
            pts = [(x, (args[0] + y) if rel else args[0])]
        else:
            raw = {'m': [0], 'l': [0], 't': [0], 'c': [0, 2, 4], 's': [0, 2], 'q': [0, 2], 'a': [5]}[c]
            pts = [((args[j] + x, args[j + 1] + y) if rel else (args[j], args[j + 1])) for j in raw]
        for px, py in pts:
            xs.append(px)
            ys.append(py)
        if c == 'a':
            r = max(abs(args[0]), abs(args[1]))
            xs += [pts[0][0] - r, pts[0][0] + r]
            ys += [pts[0][1] - r, pts[0][1] + r]
        x, y = pts[-1]
        if c == 'm':
            sx, sy = x, y
            cmd = 'l' if rel else 'L'
    return min(xs), min(ys), max(xs), max(ys)


def size_of(root):
    box = root.get('viewBox')
    if box:
        parts = [float(v) for v in re.split(r'[\s,]+', box.strip())]
        return parts[2], parts[3]
    number = lambda v: float(re.sub(r'[a-z%]+$', '', v))
    return number(root.get('width')), number(root.get('height'))


def main():
    with open(os.path.join(SRC, 'sources.json')) as f:
        sources = json.load(f)
    os.makedirs(OUT, exist_ok=True)
    made = []
    for key, source in sources.items():
        path = os.path.join(SRC, source['file'])
        root = ET.parse(path).getroot()
        if root.tag.split('}')[-1] != 'svg':
            sys.exit('not an SVG: ' + source['file'])
        silhouette = 'game-icons' in source['file']
        warnings = []
        body = convert(root, {}, warnings, silhouette, SKIP.get(key, frozenset()))
        w, h = size_of(root)
        if "'" in body or '\\' in body or '<script' in body or not body:
            sys.exit('unsafe or empty output for ' + source['file'])
        credit = {k: source[k] for k in ('title', 'page', 'author', 'licence', 'licenceUrl')}
        if silhouette or key in CROP:
            if key in CROP and 'transform=' in body:
                sys.exit('cannot crop a figure with transforms: ' + source['file'])
            boxes = [ink_box(d) for d in re.findall(r' d="([^"]+)"', body)]
            x0, y0 = min(b[0] for b in boxes), min(b[1] for b in boxes)
            x1, y1 = max(b[2] for b in boxes), max(b[3] for b in boxes)
            box = '[%s, %s, %s, %s]' % (tidy(max(0, x0)), tidy(max(0, y0)), tidy(min(w, x1)), tidy(min(h, y1)))
        else:
            box = '[0, 0, %s, %s]' % (tidy(w), tidy(h))
        with open(os.path.join(OUT, key + '.ts'), 'w') as out:
            out.write('// Generated by tools/charges.py from "%s" on Wikimedia Commons, by %s (%s).\n' % (source['title'], source['author'], source['licence']))
            out.write('// %s\n' % source['page'])
            out.write("import type { ChargeArt } from './types';\n\n")
            out.write("const art: ChargeArt = { w: %s, h: %s, box: %s, body: '%s' };\n\nexport default art;\n" % (tidy(w), tidy(h), box, body))
        made.append((key, credit))
        print('%-8s %4d paths %6d bytes box %s %s' % (key, body.count('<path'), len(body), box, '; '.join(sorted(set(warnings)))))

    header = '// Generated by tools/charges.py. Do not edit: change the script and run it again.\n'
    identifier = lambda name: re.sub(r'-([a-z])', lambda found: found.group(1).upper(), name) + 'Art'

    with open(os.path.join(OUT, 'credits.ts'), 'w') as out:
        out.write(header)
        out.write("import type { ArtCredit } from './types';\n\n")
        out.write('/** Where each drawing comes from, and on what terms, exactly as Wikimedia Commons states them. */\n')
        out.write('export const artCredits: Readonly<Record<string, ArtCredit>> = {\n')
        for key, credit in made:
            out.write('  %s: %s,\n' % (key, json.dumps(credit, ensure_ascii=False)))
        out.write('};\n')

    with open(os.path.join(OUT, 'index.ts'), 'w') as out:
        out.write(header)
        for key, _ in made:
            out.write("import %s from './%s';\n" % (identifier(key), key))
        out.write("import type { ChargeArt } from './types';\n\n")
        out.write('/** Every drawing, by id: for the build, the tests and the maker. */\n')
        out.write('export const chargeArt: Readonly<Record<string, ChargeArt>> = {\n')
        for key, _ in made:
            out.write('  %s: %s,\n' % (key, identifier(key)))
        out.write('};\n')


if __name__ == '__main__':
    main()
