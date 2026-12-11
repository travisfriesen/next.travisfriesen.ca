#!/usr/bin/env python3
"""Tesserae mural maker: turn any image into a dithered tile mosaic SVG.

  python3 mural.py photo.png out.svg --tiles 90 --ramp night
  python3 mural.py photo.png out.svg --tiles 60 --ramp "#15111A,#3A1620,#8E2A1F,#D99A2B,#FFF7E0" --shimmer

How it works (the same method as the site headers):
 1. Shrink the image to one pixel per tile and take each tile's brightness (0..1).
 2. Map brightness onto a ramp of flat colours. A 4x4 Bayer matrix decides, tile by tile,
    whether to round up or down to the next ramp colour. That is the "dither".
 3. Write the SVG as flat horizontal runs (same-colour neighbours merge into one <rect>)
    and lay one 2px grout pattern over everything, so the grid costs almost nothing.
 --shimmer also writes out-shimmer.svg: the same image dithered with the Bayer pattern
    shifted one tile. Stack it over the base and blink it with steps() for a glitter effect.
Needs Pillow (pip install pillow). Use --color to take hue from the image instead of a ramp.
"""
import argparse, sys
from PIL import Image

B = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]
RAMPS = {
    'night': '#0E1530,#141E40,#1E2D5C,#243670,#8E2A1F,#C8643B,#D99A2B,#E9B949,#FFF7E0',
    'day':   '#F1EEDB,#D8EAE0,#B8DADA,#94C2D4,#4E907E,#324A9A',
    'ember': '#15111A,#3A1620,#8E2A1F,#C8643B,#D99A2B,#E9B949,#F6DE9E,#FFF1C9',
}

def pick(v, ramp, x, y):
    v = max(0, min(1, v)) * (len(ramp) - 1)
    i = int(v); th = (B[y % 4][x % 4] + .5) / 16
    return ramp[min(i + (1 if v - i > th else 0), len(ramp) - 1)]

def svg(rows, W, H, T, grout, with_grout=True):
    o = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W*T} {H*T}" width="{W*T}" height="{H*T}" shape-rendering="crispEdges">']
    if with_grout:
        o.append(f'<defs><pattern id="g" width="{T}" height="{T}" patternUnits="userSpaceOnUse"><rect width="{T}" height="2" fill="{grout}"/><rect width="2" height="{T}" fill="{grout}"/></pattern></defs>')
    for y, row in enumerate(rows):
        x = 0
        while x < W:
            c = row[x]; x2 = x
            while x2 < W and row[x2] == c: x2 += 1
            if c: o.append(f'<rect x="{x*T}" y="{y*T}" width="{(x2-x)*T}" height="{T}" fill="{c}"/>')
            x = x2
    if with_grout: o.append(f'<rect width="{W*T}" height="{H*T}" fill="url(#g)"/>')
    return ''.join(o) + '</svg>'

def main():
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument('image'); a.add_argument('out')
    a.add_argument('--tiles', type=int, default=80, help='tiles across (default 80)')
    a.add_argument('--tile', type=int, default=16, help='tile size in px (default 16)')
    a.add_argument('--ramp', default='ember', help='name (%s) or comma list of hex colours, dark to light' % '/'.join(RAMPS))
    a.add_argument('--grout', default='#15111A', help='grout colour (default dark; use #F3E8CC on light pages)')
    a.add_argument('--contrast', type=float, default=1.0)
    a.add_argument('--invert', action='store_true')
    a.add_argument('--shimmer', action='store_true', help='also write <out>-shimmer.svg')
    a.add_argument('--color', action='store_true', help='keep the image hue: snap each tile to a 6-level RGB cube')
    o = a.parse_args()
    ramp = (RAMPS.get(o.ramp, o.ramp)).split(',')
    im = Image.open(o.image).convert('RGB')
    W = o.tiles; H = max(1, round(im.height * W / im.width))
    sm = im.resize((W, H), Image.LANCZOS)
    L = sm.convert('L')
    def v(x, y):
        t = L.getpixel((x, y)) / 255
        t = max(0, min(1, (t - .5) * o.contrast + .5))
        return 1 - t if o.invert else t
    def colour(x, y, sx):
        if o.color:
            r, g, b = sm.getpixel((x, y)); q = lambda c: min(5, int(c / 255 * 5 + (B[y % 4][(x + sx) % 4] + .5) / 16)) * 51
            return '#%02X%02X%02X' % (q(r), q(g), q(b))
        return pick(v(x, y), ramp, x + sx, y)
    A = [[colour(x, y, 0) for x in range(W)] for y in range(H)]
    open(o.out, 'w').write(svg(A, W, H, o.tile, o.grout))
    if o.shimmer:
        S = [[colour(x, y, 1) if colour(x, y, 1) != A[y][x] else None for x in range(W)] for y in range(H)]
        open(o.out.replace('.svg', '') + '-shimmer.svg', 'w').write(svg(S, W, H, o.tile, o.grout, False))
    print(f'{o.out}: {W}x{H} tiles, {o.tile}px, {len(ramp)} colours')
main()
