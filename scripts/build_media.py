"""Build the site's media from the project sources (run from the website folder).

Usage: python scripts/build_media.py
Writes web-ready H.264 videos, posters and images into public/media/.
Sources are listed in PLAN.md; re-run after changing them.
"""
import subprocess
from pathlib import Path

from PIL import Image

OUT = Path("public/media")
OUT.mkdir(parents=True, exist_ok=True)
A2 = Path("E:/Code_Research/research_wiki_vault/assignments/a2-work")
WM = Path("E:/Code_Research/research_wiki_vault/projects/world-model-imitation")
CC = Path("E:/Code_Research/boson_hackathon/cs2-probe")
BONDLAB = Path("D:/Code/research/claude-project/media/bondlab-demo-short.mp4")

H264 = ["-c:v", "libx264", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-an", "-preset", "slow"]


def ff(*args):
    subprocess.run(["ffmpeg", "-v", "error", "-y", *map(str, args)], check=True)


def poster(video: Path, at: float = 0.0):
    ff("-ss", at, "-i", video, "-frames:v", "1", "-q:v", "3", video.with_suffix(".jpg"))


# 1. Diffusion policy, nut assembly: both cameras (agent view | wrist), text bands cropped.
nut = OUT / "nut-assembly.mp4"
ff("-i", A2 / "experiments/q3-x0-confirmation-2026-10-15/videos/clean_clip-case-00.mp4",
   "-vf", "crop=336:168:0:27,setpts=0.5*PTS,scale=1008:504:flags=lanczos,minterpolate=fps=24:mi_mode=blend",
   *H264, "-crf", "22", nut)
poster(nut, 3)
front = OUT / "nut-front.mp4"  # front camera only, for the project card
ff("-i", A2 / "experiments/q3-x0-confirmation-2026-10-15/videos/clean_clip-case-00.mp4",
   "-vf", "crop=168:168:0:27,setpts=0.5*PTS,scale=720:720:flags=lanczos,minterpolate=fps=24:mi_mode=blend",
   *H264, "-crf", "22", front)
poster(front, 3)

# 2. DMP ball catching: overlay text cropped, three catching episodes.
ball = OUT / "ball-catch.mp4"
ff("-ss", "8.4", "-t", "6.4", "-i", A2 / "submission-candidate/Q2/results/ballcatch.mp4",
   "-vf", "crop=640:480:0:80,fps=30", *H264, "-crf", "23", ball)
poster(ball, 0.5)

# 3. World models, robosuite Lift: crossfaded frames from a behavior-cloning rollout.
frames = [WM / f"presentation/assets/bc-step{n}.png" for n in ("000", "030", "045", "060", "100", "150", "200", "250")]
inputs = []
for f in frames:
    inputs += ["-loop", "1", "-t", "1.2", "-i", f]
hold, fade = 1.2, 0.4
chain, last, offset = [], "[0:v]", 0.0
for i in range(1, len(frames)):
    offset += hold - fade
    tag = f"[x{i}]"
    chain.append(f"{last}[{i}:v]xfade=transition=fade:duration={fade}:offset={offset:.2f}{tag}")
    last = tag
chain.append(f"{last}scale=720:720:flags=lanczos,fps=30,format=yuv420p[out]")
lift = OUT / "lift.mp4"
ff(*inputs, "-filter_complex", ";".join(chain), "-map", "[out]", *H264, "-crf", "22", lift)
poster(lift, 0)
for f in frames:  # individual frames for the scrubber on the project page
    Image.open(f).convert("RGB").resize((640, 640), Image.LANCZOS).save(OUT / f"lift-{f.stem[-3:]}.webp", quality=86)

# 4. BondLab product demo.
bond = OUT / "bondlab-loop.mp4"  # calculator scenes only (3.2-10 s)
ff("-ss", "3.2", "-t", "6.8", "-i", BONDLAB, "-vf", "scale=1280:-2,fps=30", *H264, "-crf", "26", bond)  # skip the intro title card
poster(bond, 1.5)

# 5. World-model predictions: real future (row 1) vs a world model's imagined frames (row 3), labels cropped.
pred = Image.open(WM / "implementation/review/project-review-2026-11-09/predicted-frames-grasp.png").convert("RGB")
w, h = pred.size  # 1338 x 614: label column ~148 px, header ~20 px, three rows of ~197 px
x0, top, row_h = 148, 20, 197
real = pred.crop((x0, top, w, top + row_h))
imag = pred.crop((x0, top + 2 * row_h, w, top + 3 * row_h))
strip = Image.new("RGB", (w - x0, 2 * row_h + 6), (255, 255, 255))
strip.paste(real, (0, 0))
strip.paste(imag, (0, row_h + 6))
strip.save(OUT / "wm-predictions.webp", quality=88)

# 6. ClutchCast HUD design board.
Image.open(CC / "data/hud-design-preview.png").convert("RGB").resize((1400, 1008), Image.LANCZOS).save(
    OUT / "clutchcast-hud.webp", quality=86)

print("media written to", OUT.resolve())
for p in sorted(OUT.iterdir()):
    print(f"{p.name:32s} {p.stat().st_size/1024:8.0f} KB")
