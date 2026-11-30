"""Re-render a real rollout of the trained x0 DDPM policy at display resolution.

The policy still receives its normal low-resolution observations; extra cameras are
rendered only for display. Uses a saved initial state and seeds from the x0 confirmation
run so the rollout is a genuine evaluation-style episode. Read-only with respect to the
assignment: loads the checkpoint, writes only to ./out next to this script.
"""
import argparse
import json
import os
import random
import sys
from pathlib import Path

os.environ.setdefault('MUJOCO_GL', 'egl')
sys.dont_write_bytecode = True
NATIVE = Path('/home/redb0ne/code/csc2626-a2/Q3')
CONF = Path('/mnt/e/Code_Research/research_wiki_vault/assignments/a2-work/experiments/q3-x0-confirmation-2026-10-15')
OUT = Path(__file__).resolve().parent / 'out'
sys.path.insert(0, str(NATIVE))
os.chdir(NATIVE)

p = argparse.ArgumentParser()
p.add_argument('--stills', action='store_true')
p.add_argument('--episode', type=int, default=35)
p.add_argument('--cams', default='frontview,agentview,sideview,birdview')
p.add_argument('--w', type=int, default=1280)
p.add_argument('--h', type=int, default=720)
p.add_argument('--after', type=int, default=40, help='steps to keep after first success')
p.add_argument('--pull', type=float, default=0.0)
p.add_argument('--lift', type=float, default=0.0)
p.add_argument('--shift', type=float, default=0.0)
p.add_argument('--tag', default='base')
a = p.parse_args()

import numpy as np
import torch
from PIL import Image
from diffusion_policy import build_arg_parser, build_networks, SHAPE_META
from ddpm import DDPM
from utils.common import make_single_env, set_seed
from utils.dataset import RobomimicImageDataset

args = build_arg_parser().parse_args([])
args.device = 'cuda'
args.predict_x0 = True
args.mode = 'inference'
args.dataset_path = str(NATIVE / args.dataset_path)
ENV_SEEDS = list(range(2026101550, 2026101600))
POLICY_SEEDS = list(range(1305000, 1305050))
ep = a.episode
env_seed, policy_seed = ENV_SEEDS[ep], POLICY_SEEDS[ep]
cams = a.cams.split(',')
OUT.mkdir(exist_ok=True)

set_seed(0)
dataset = None
if not a.stills:
    dataset = RobomimicImageDataset(args.dataset_path, shape_meta=SHAPE_META, horizon=10, pad_before=0, pad_after=7, abs_action=False)
env = make_single_env(args, SHAPE_META)


def shot(cam):
    return env.env.render(mode='rgb_array', height=a.h, width=a.w, camera_name=cam)


def adjust_camera(cam, pull, lift, shift):
    """Display-only camera move: back along the view axis, up, and sideways (metres)."""
    sim = env.env.env.sim
    cid = sim.model.camera_name2id(cam)
    w, x, y, z = sim.model.cam_quat[cid]
    R = np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)],
                  [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
                  [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])
    sim.model.cam_pos[cid] = sim.model.cam_pos[cid] + R[:, 2] * pull + np.array([0, 0, lift]) + R[:, 0] * shift
    sim.forward()


initial = np.load(CONF / 'initial-states' / f'episode-{ep:02d}.npy', allow_pickle=False)
random.seed(env_seed)
np.random.seed(env_seed)
env.env.reset()
obs = env.get_observation(env.env.reset_to({'states': initial.copy()}))
if a.pull or a.lift or a.shift:
    for cam in cams:
        if cam == 'sideview':
            adjust_camera(cam, a.pull, a.lift, a.shift)

if a.stills:
    for cam in cams:
        try:
            Image.fromarray(shot(cam)).save(OUT / f'still-ep{ep}-{cam}-{a.tag}.jpg', quality=92)
            print('ok', cam, flush=True)
        except Exception as exc:  # camera names differ by robosuite version
            print('fail', cam, repr(exc), flush=True)
    sys.exit(0)

condition, network = build_networks(args)
agent = DDPM(network, condition, diffusion_steps=50, predict_noise=False, optim_params={'lr': args.lr}, device='cuda')
agent.load(str(NATIVE / 'results/diffusion_policy_x0/models/model_x0_final.pt'))
agent.eval()
agent.model_ema.eval()

dirs = {}
for cam in cams:
    d = OUT / f'ep{ep:02d}-{cam}-{a.tag}'
    d.mkdir(exist_ok=True)
    dirs[cam] = d
k = 0


obs_dir = OUT / f'ep{ep:02d}-obs'
obs_dir.mkdir(exist_ok=True)


def save():
    global k
    for cam in cams:
        Image.fromarray(shot(cam)).save(dirs[cam] / f'{k:04d}.jpg', quality=94)
    # The exact 84x84 images the policy receives at this step.
    for key, tag in [('agentview_image', 'front'), ('robot0_eye_in_hand_image', 'wrist')]:
        im = (np.moveaxis(obs[key], 0, -1) * 255).clip(0, 255).astype(np.uint8)
        Image.fromarray(im).save(obs_dir / f'{tag}-{k:04d}.png')
    k += 1


random.seed(policy_seed)
np.random.seed(policy_seed)
torch.manual_seed(policy_seed)
torch.cuda.manual_seed_all(policy_seed)
steps, first, done = 0, None, False
save()
while not done and steps < 500:
    obs_cond = {key: torch.as_tensor(dataset.normalizer['obs'][key].normalize(v.astype(np.float32))[None], device='cuda', dtype=torch.float32) for key, v in obs.items()}
    prior = torch.zeros((1, 10, 7), device='cuda')
    pred = agent.sample(prior=prior, n_samples=1, sample_steps=50, use_ema=True, condition=obs_cond)
    actions = dataset.normalizer['action'].unnormalize(pred.detach().cpu().numpy())[0]
    for act in actions[:8]:
        obs, reward, done, info = env.step(act)
        steps += 1
        save()
        if reward > 0 and first is None:
            first = steps
        if done or steps >= 500:
            break
    if first is not None and steps >= first + a.after:
        break
    if steps % 40 == 0:
        print('step', steps, 'first_success', first, flush=True)

meta = {'episode': ep, 'environment_seed': env_seed, 'sampling_seed': policy_seed, 'cameras': cams,
        'first_success_step': first, 'steps': steps, 'frames': k, 'size': [a.w, a.h],
        'checkpoint': 'results/diffusion_policy_x0/models/model_x0_final.pt', 'sampler': 'baseline, 50 denoising steps, EMA'}
(OUT / f'ep{ep:02d}-meta.json').write_text(json.dumps(meta, indent=2))
print('done', json.dumps(meta), flush=True)
