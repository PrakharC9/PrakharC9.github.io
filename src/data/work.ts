// Project list for the home page and project pages. Keep claims identical to the
// resume workspace's facts (see ../../AGENTS.md); group projects say "we".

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
  archive?: boolean;
  href?: string; // external link instead of a case-study page
}

export const work: Work[] = [
  {
    slug: 'robot-learning',
    archive: true,
    title: 'Visuomotor robot learning',
    kicker: 'Diffusion policies, movement primitives and DAgger in simulation',
    summary:
      'Three robot-learning problems built end to end: a diffusion policy for nut assembly, motion primitives that catch a thrown ball, and an interactive imitation loop that teaches a car to drive.',
    year: '2026',
    context: 'Course projects · University of Toronto',
    tags: ['DDPM', 'DMPs', 'DAgger', 'MuJoCo', 'robomimic'],
    clips: [
      { src: '/media/ddpm-side.mp4', poster: '/media/ddpm-side.jpg', alt: 'One evaluation episode of a diffusion policy fitting a square nut onto a peg in simulation, at 1.5× speed.' },
      { src: '/media/ball-catch.mp4', poster: '/media/ball-catch.jpg', alt: 'A mobile robot catches three throws in simulation using movement primitives.' },
    ],
  },
  {
    slug: 'world-models',
    archive: true,
    title: 'Decision-focused world models',
    kicker: 'Teaching a world model to rank actions, not just predict pixels',
    summary:
      'A behavior-cloning policy proposes several next moves; a learned world model imagines how each one plays out and picks the best. Training it to rank actions, rather than only reconstruct frames, raised held-out task success by 18.7 points.',
    year: '2026',
    context: 'Research · University of Toronto',
    tags: ['World models', 'Imitation learning', 'PyTorch', 'robosuite'],
    clips: [{ src: '/media/lift.mp4', poster: '/media/lift.jpg', alt: 'An imitation policy lifting a red cube in simulation.' }],
    image: { src: '/media/wm-predictions.webp', alt: 'Six real frames of a robot approaching a cube above the corresponding frames imagined by our world model.' },
  },
  {
    slug: 'tandem',
    archive: true,
    title: 'Tandem',
    kicker: 'A voice assistant that operates your Android phone with you',
    summary:
      'Say what you need and Tandem does it across apps, or talks you through it. Built in a team at the Higgs Audio Hackathon, where it was a finalist and runner-up.',
    year: '2026',
    context: 'Hackathon · Boson AI and U of T',
    tags: ['Voice agents', 'Tool calling', 'Kotlin', 'TypeScript'],
    art: 'voice',
  },
  {
    slug: 'halflife',
    archive: true,
    title: 'HalfLife',
    kicker: 'From weekly market reports to measured price impact',
    summary:
      'An LLM pipeline that turns five years of weekly reports into quote-verified events, plus a careful study of how quickly their effect on prices fades. Research project with Unilever Horizon3 AI Labs.',
    year: '2026',
    context: 'Industry research · Unilever Horizon3 AI Labs',
    tags: ['LLM pipelines', 'Time series', 'Evaluation'],
    art: 'decay',
  },
  {
    slug: 'bondlab',
    clips: [{ src: '/media/bondlab-loop.mp4', poster: '/media/bondlab-loop.jpg', alt: 'BondLab calculating bond yield, risk and the after-tax advantage over a bank deposit.' }],
    title: 'BondLab',
    kicker: 'Fixed-income tools for everyday investors',
    summary:
      'A live site with eleven bond calculators on a tested bond-math engine: yields, duration, convexity and XIRR, kept current with weekly market updates.',
    year: '2026',
    context: 'Independent · live at bondlab.in',
    tags: ['Astro', 'TypeScript', 'Vitest'],
  },
  {
    slug: 'clutchcast',
    image: { src: '/media/clutchcast-hud.webp', alt: 'ClutchCast interface design with four example commentary states.' },
    title: 'ClutchCast',
    kicker: 'A live voice commentator for Counter-Strike 2',
    summary:
      'Turns the game’s official telemetry into verified facts, then speaks short, grounded commentary and answers questions mid-match without touching the game.',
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
      'An LLM prototype that drafts session notes and intake summaries for a clinician to review, approve and save, with summaries across sessions.',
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
