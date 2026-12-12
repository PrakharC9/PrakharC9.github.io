"""Emit the two lines of the social preview as outlines from the site's WOFF."""
from pathlib import Path

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.ttLib import TTFont

font = TTFont(Path("node_modules/@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2"))
cmap = font.getBestCmap()
glyphs = font.getGlyphSet(location={"wght": 410})
em = font["head"].unitsPerEm
scale = 98 / em

print('<svg xmlns="http://www.w3.org/2000/svg" width="500" height="280" fill="#edf3ea">')
for baseline, line in [(116, "Prakhar"), (216, "Choudhary")]:
    x = 0
    for ch in line:
        glyph = glyphs[cmap[ord(ch)]]
        pen = SVGPathPen(glyphs)
        glyph.draw(pen)
        transform = f"translate({x:.2f} {baseline}) scale({scale} {-scale})"
        print(f'<path d="{pen.getCommands()}" transform="{transform}"/>')
        x += (glyph.width - .06 * em) * scale
print("</svg>")
