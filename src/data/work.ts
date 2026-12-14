// Project list for the home page and project pages. Keep claims identical to the
// resume workspace's facts (see ../../AGENTS.md); group projects say "we".

import { url } from '../lib/url';

export interface Work {
  slug: 'world-models' | 'robot-learning' | 'tandem' | 'halflife' | 'bondlab' | 'clutchcast' | 'mindscribe';
  title: string;
  kicker: string; // one short line under the title
  summary: string;
  year: string;
  context: string;
  tags: string[];
  clips?: { src: string; poster: string; alt: string }[];
  image?: { src: string; alt: string };
  art?: 'voice' | 'decay' | 'notes';
  href?: string; // external link instead of a case-study page
}

export const work: Work[] = [
  {
    slug: 'robot-learning',
    title: 'Visuomotor robot learning',
    kicker: 'Diffusion policies, movement primitives and DAgger in simulation',
    summary:
      'I trained a robot to fit a nut onto a peg, used movement primitives to catch a ball and taught a car to drive with DAgger in simulation.',
    year: '2026',
    context: 'Course projects · University of Toronto',
    tags: ['DDPM', 'DMPs', 'DAgger', 'MuJoCo', 'robomimic'],
    clips: [
      { src: url('/media/ddpm-side.mp4'), poster: url('/media/ddpm-side.jpg'), alt: 'One evaluation episode of a diffusion policy fitting a square nut onto a peg in simulation, at 1.5× speed.' },
      { src: url('/media/ball-catch.mp4'), poster: url('/media/ball-catch.jpg'), alt: 'A mobile robot catches three throws in simulation using movement primitives.' },
    ],
  },
  {
    slug: 'world-models',
    title: 'Decision-focused world models',
    kicker: 'Can a world model help a robot choose its next move?',
    summary:
      'We trained a world model to rank candidate actions. Held-out task success rose by 18.7 points over a standard world model.',
    year: '2026',
    context: 'Research · University of Toronto',
    tags: ['World models', 'Imitation learning', 'PyTorch', 'robosuite'],
    clips: [{ src: url('/media/lift.mp4'), poster: url('/media/lift.jpg'), alt: 'An imitation policy lifting a red cube in simulation.' }],
    image: { src: url('/media/wm-predictions.webp'), alt: 'Six real frames of a robot approaching a cube above the corresponding frames imagined by our world model.' },
  },
  {
    slug: 'tandem',
    title: 'Tandem',
    kicker: 'A voice assistant that works across Android apps',
    summary:
      'Our team of five built an Android voice assistant that can act across apps or guide you step by step. Tandem was a finalist and runner-up at the Higgs Audio Hackathon.',
    year: '2026',
    context: 'Hackathon · Boson AI and U of T',
    tags: ['Voice agents', 'Tool calling', 'Kotlin', 'TypeScript'],
    art: 'voice',
  },
  {
    slug: 'halflife',
    title: 'HalfLife',
    kicker: 'How quickly do prices reflect the news?',
    summary:
      'We studied how prices responded to events in five years of weekly reports, in a research project with Unilever Horizon3 AI Labs.',
    year: '2026',
    context: 'Industry research · Unilever Horizon3 AI Labs',
    tags: ['LLM pipelines', 'Time series', 'Evaluation'],
    art: 'decay',
  },
  {
    slug: 'bondlab',
    clips: [{ src: url('/media/bondlab-loop.mp4'), poster: url('/media/bondlab-loop.jpg'), alt: "BondLab calculating a bond's yield and its after-tax advantage over a bank deposit." }],
    title: 'BondLab',
    kicker: 'Fixed-income tools for everyday investors',
    summary:
      'Eleven calculators for bond investors in India, with yields, duration, convexity and XIRR. I update the market data weekly.',
    year: '2026',
    context: 'Independent · live at bondlab.in',
    tags: ['Astro', 'TypeScript', 'Vitest'],
  },
  {
    slug: 'clutchcast',
    image: { src: url('/media/clutchcast-hud.webp'), alt: 'ClutchCast interface design with four example commentary states.' },
    title: 'ClutchCast',
    kicker: 'A live voice commentator for Counter-Strike 2',
    summary:
      'We used official Counter-Strike 2 telemetry to generate live commentary and answer questions during a match.',
    year: '2026',
    context: 'Prototype · Higgs Realtime',
    tags: ['Real-time speech', 'Node.js', 'Python'],
  },
  {
    slug: 'mindscribe',
    art: 'notes',
    title: 'MindScribe',
    kicker: 'Drafting session notes for mental-health clinicians',
    summary:
      'A prototype that drafts session notes and intake summaries for clinicians to review and approve.',
    year: '2026',
    context: 'Prototype · on GitHub',
    tags: ['Next.js', 'FastAPI', 'Supabase', 'Claude'],
    href: 'https://github.com/PrakharC9/MindScribe',
  },
];

export const bySlug = (slug: string) => work.find((w) => w.slug === slug)!;
export const nextOf = (slug: string) => {
  const pages = work.filter((w) => !w.href);
  const i = pages.findIndex((w) => w.slug === slug);
  return pages[(i + 1) % pages.length];
};
