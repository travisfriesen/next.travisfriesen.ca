# Tile tools

Internal Python tools (need Pillow: `pip install pillow`) for the tile art.

## Turn an image into a tile mosaic

```
pnpm tiles photo.png public/tiles/photo.svg --tiles 90 --ramp night --shimmer
```

Shrinks the image to one pixel per tile, maps brightness onto a colour ramp with a 4x4 Bayer dither, and writes flat SVG runs with a 2px grout pattern.

| Flag | What it does |
| --- | --- |
| `--tiles N` | tiles across (default 80) |
| `--ramp` | `night`, `day`, `ember`, or a comma list of hex colours, dark to light |
| `--grout` | grout colour; use `#F3E8CC` for light pages |
| `--contrast`, `--invert` | adjust the brightness before dithering |
| `--color` | keep the image's hue instead of using a ramp |
| `--shimmer` | also write `<out>-shimmer.svg`, a shifted dither to blink over the base |

Use the SVG in a page with `image-rendering: pixelated`.

## Regenerate the shared sky

```
pnpm sky dark
pnpm sky light
```

Writes `{D,L}-space.png` (7680 x 2624: 480 x 164 tiles, so it covers screens up to about 5000px wide), `-shim.svg` and `-stars.svg` into `public/sky/`. Set `OUT=some/folder` to write elsewhere and `W=tiles` to change the width. Region origins in tiles: home (180,4), work (300,4), projects (140,56), blog (180,146). If you move them, update `OFF` in `src/lib/camera.ts` to match. Edit the palette and placement at the top of `canvas.py`.

`icons.py` holds the 8x8 pixel icons used by the original prototype.
