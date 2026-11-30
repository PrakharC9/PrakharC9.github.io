"""Build public/og.png (1200x630) in the site's own type: Instrument Serif + Inter, paper palette,
and a crisp frame from the re-rendered diffusion-policy episode. Run from the website folder:

    python scripts/build_og.py
"""
import subprocess
import tempfile
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
FS = ROOT / 'node_modules/@fontsource/instrument-serif/files'
INTER = ROOT / 'node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2'
VIDEO = ROOT / 'public/media/ddpm-side.mp4'
OUT = ROOT / 'public/og.png'

PAPER, INK, INK2, MUTED, LINE = '#f7f6f2', '#161514', '#3a3835', '#6e6b66', '#e4e1da'
W, H, S = 1200, 630, 2  # draw at 2x, downsample for smooth edges


def serif(size, italic=False):
    return ImageFont.truetype(str(FS / f"instrument-serif-latin-400-{'italic' if italic else 'normal'}.woff"), size * S)


def inter(size, weight=450):
    f = ImageFont.truetype(str(INTER), size * S)
    f.set_variation_by_axes([weight])
    return f


def frame_at(t):
    with tempfile.TemporaryDirectory() as tmp:
        png = Path(tmp) / 'f.png'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(t), '-i', str(VIDEO), '-frames:v', '1', str(png)], check=True)
        return Image.open(png).convert('RGB')


img = Image.new('RGB', (W * S, H * S), PAPER)
d = ImageDraw.Draw(img)

# Right: the robot, cropped around the arm and table, with rounded corners and a hairline.
shot = frame_at(3.2)  # 1600x800, arm carrying the nut
crop = shot.crop((470, 40, 1230, 800)).resize((468 * S, 468 * S), Image.LANCZOS)
x0, y0 = 672 * S, 81 * S
mask = Image.new('L', crop.size, 0)
ImageDraw.Draw(mask).rounded_rectangle((0, 0, crop.width - 1, crop.height - 1), radius=16 * S, fill=255)
img.paste(crop, (x0, y0), mask)
d.rounded_rectangle((x0, y0, x0 + crop.width - 1, y0 + crop.height - 1), radius=16 * S, outline=LINE, width=S)

# Left: affiliation, name, the site's headline (with "act" in italic), address.
L = 72 * S
d.text((L, 112 * S), 'MScAC, Artificial Intelligence · University of Toronto', font=inter(19, 450), fill=MUTED, anchor='ls')
d.text((L, 204 * S), 'Prakhar Choudhary', font=serif(74), fill=INK, anchor='ls')

lines = [[('I build learning systems', False)],
         [('that ', False), ('act', True), (', and I measure', False)],
         [('whether they actually work.', False)]]
y = 300 * S
for line in lines:
    x = L
    for text, it in line:
        f = serif(42, it)
        d.text((x, y), text, font=f, fill=INK2, anchor='ls')
        x += d.textlength(text, font=f)
    y += 50 * S

d.line((L, 470 * S, L + 120 * S, 470 * S), fill=INK, width=S)
d.text((L, 512 * S), 'World models, robot learning and LLM agents', font=inter(20, 450), fill=INK2, anchor='ls')
d.text((L, 549 * S), 'prakharc9.github.io', font=inter(18, 450), fill=MUTED, anchor='ls')

img.resize((W, H), Image.LANCZOS).save(OUT, optimize=True)
print('wrote', OUT)
