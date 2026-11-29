#!/usr/bin/env python3
"""
Writes src/assets/mark.svg, Seal's own mark: Lorc's wax seal from game-icons.net (CC BY 3.0, on
Wikimedia Commons as "Wax-seal - Lorc - game-icons.svg", kept in art/commons/) in red, with the
Eurth yurt, as it is, in a darker disc where the icon has its crown.

    python3 -I tools/mark.py

The icon's path is kept as drawn: the blob, the ring cut out of it, the disc inside and the drop.
Only the crown is left out. The yurt comes from @eurth/style unchanged (never redrawn).
"""
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ICON = os.path.join(ROOT, 'art', 'commons', 'Wax-seal_-_Lorc_-_game-icons.svg')
YURT = os.path.join(ROOT, 'node_modules', '@eurth', 'style', 'src', 'assets', 'eurth-yurt.svg')
OUT = os.path.join(ROOT, 'src', 'assets', 'mark.svg')

WAX = '#cc463f'      # src/seal/wax.ts: red wax
PRESSED = '#4a0c10'  # and its pressed tone
YURT_FILL = '#f5d98e'  # pale gold, as on the mock-up board

# The disc inside the ring, where the crown is: centre and radius in the icon's 512 units.
DISC = (263.093, 261.688, 140.81)
# The yurt's own drawing: its ink spans x 46.6-211.4 and y 67-190.1 in its 257.2 square.
YURT_INK = (46.6, 67.0, 211.4, 190.1)


def main():
    d = re.search(r' d="([^"]+)"', open(ICON).read()).group(1)
    crown = d.index('zm-9.344')  # the first piece of the crown
    drop = d.index('M457')        # the drop of wax at the lower right
    kept = d[:crown] + 'z' + d[drop:]

    yurt = open(YURT).read()
    inner = re.search(r'<svg[^>]*>(.*)</svg>', yurt, re.S).group(1).replace('fill="currentColor"', '')
    x0, y0, x1, y1 = YURT_INK
    cx, cy, r = DISC
    scale = (r * 1.3) / (x1 - x0)
    tx = cx - (x0 + x1) / 2 * scale
    ty = cy - (y0 + y1) / 2 * scale + r * 0.02

    svg = (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="64" height="64">'
        f'<path fill="{WAX}" d="{kept}"/>'
        f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{PRESSED}"/>'
        f'<g fill="{YURT_FILL}" transform="translate({tx:.2f} {ty:.2f}) scale({scale:.4f})">{inner}</g>'
        '</svg>\n'
    )
    with open(OUT, 'w') as f:
        f.write(svg)
    print('wrote', OUT, len(svg), 'bytes')


if __name__ == '__main__':
    main()
