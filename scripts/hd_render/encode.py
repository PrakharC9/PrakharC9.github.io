"""Encode rendered rollout frames into looping web videos (1.5x speed, hold, crossfade back to start)."""
import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image

OUT = Path(__file__).resolve().parent / 'out'
MEDIA = Path('D:/All Documents/cv_resume_cover_letter/website/public/media')


def with_inset(img, idx, obs_dir, scale=3, gap=14, margin=26, border=3):
    """Paste the policy's two 84x84 inputs (nearest-neighbour, so pixels stay honest) bottom-right."""
    from PIL import ImageDraw
    s = 84 * scale
    x = img.width - margin - 2 * s - gap
    y = img.height - margin - s
    for j, tag in enumerate(['front', 'wrist']):
        tile = Image.open(Path(obs_dir) / f'{tag}-{idx:04d}.png').convert('RGB').resize((s, s), Image.NEAREST)
        bx = x + j * (s + gap)
        ImageDraw.Draw(img).rectangle([bx - border, y - border, bx + s + border - 1, y + s + border - 1], fill=(247, 246, 242))
        img.paste(tile, (bx, y))
    return img


def build(src_dir, name, size, hold=15, fade=14, crf=24, obs_dir=None):
    frames = sorted(Path(src_dir).glob('*.jpg'))

    def load(i):
        im = Image.open(frames[i]).convert('RGB')
        if obs_dir:
            im = with_inset(im, i, obs_dir)
        return im.resize(size, Image.LANCZOS)

    first = load(0)
    last = load(len(frames) - 1)
    with tempfile.TemporaryDirectory() as tmp:
        tmp = Path(tmp)
        k = 0
        for i in range(len(frames)):
            load(i).save(tmp / f'{k:05d}.png')
            k += 1
        for _ in range(hold):
            last.save(tmp / f'{k:05d}.png')
            k += 1
        for i in range(1, fade + 1):
            Image.blend(last, first, i / (fade + 1)).save(tmp / f'{k:05d}.png')
            k += 1
        out = MEDIA / f'{name}.mp4'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', '30', '-i', str(tmp / '%05d.png'),
                        '-c:v', 'libx264', '-preset', 'slow', '-crf', str(crf), '-pix_fmt', 'yuv420p',
                        '-movflags', '+faststart', '-an', str(out)], check=True)
        first.save(MEDIA / f'{name}.jpg', quality=88)
        print(name, k, 'frames', out.stat().st_size // 1024, 'KB')


if __name__ == '__main__':
    which = sys.argv[1:] or ['side', 'agent', 'inset']
    if 'side' in which:
        build(OUT / 'ep35-sideview-p3', 'ddpm-side', (1600, 800))
    if 'agent' in which:
        build(OUT / 'ep35-agentview-sq', 'ddpm-agent', (720, 720))
    if 'inset' in which:
        build(OUT / 'ep35-sideview-p3obs', 'ddpm-side-inputs', (1600, 800), obs_dir=OUT / 'ep35-obs', crf=23)
