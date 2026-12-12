"""Emit the two lines of the social preview as outlines from the site's WOFF."""
from pathlib import Path

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.ttLib import TTFont

font = TTFont(Path("node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff"))
cmap = font.getBestCmap()
glyphs = font.getGlyphSet()
em = font["head"].unitsPerEm
scale = 120 / em

print('<svg xmlns="http://www.w3.org/2000/svg" width="500" height="280" fill="#edf3ea">')
for baseline, line in [(111, "Prakhar"), (219, "Choudhary")]:
    x = 0
    for ch in line:
        glyph = glyphs[cmap[ord(ch)]]
        pen = SVGPathPen(glyphs)
        glyph.draw(pen)
        transform = f"translate({x:.2f} {baseline}) scale({scale} {-scale})"
        print(f'<path d="{pen.getCommands()}" transform="{transform}"/>')
        x += (glyph.width - .027 * em) * scale
print("</svg>")
