// Project list for the home page and project pages. Keep claims identical to the
// resume workspace's facts (see ../../AGENTS.md); group projects say "we".

export interface Work {
  slug: string;
  title: string;
  kicker: string; // one short line under the title
  summary: string;
  year: string;
  context: string;
  tags: string[];
  media?: { src: string; poster?: string; alt: string; fit?: 'cover' | 'contain'; position?: string; ratio?: string; rows?: [string, string] };
  art?: 'voice' | 'decay' | 'notes';
  href?: string; // external link instead of a case-study page
  feature?: { video: string; poster: string; image: string; alt: string };
}

export const work: Work[] = [
  {
    slug: 'world-models',
    title: 'Decision-focused world models',
    kicker: 'Teaching a world model to rank actions, not just predict pixels',
    summary:
      'A behavior-cloning policy proposes several next moves; a learned world model imagines how each one plays out and picks the best. Training it to rank actions, rather than only reconstruct frames, raised held-out task success by 18.7 points.',
    year: '2026',
    context: 'Research · University of Toronto',
    tags: ['World models', 'Imitation learning', 'PyTorch', 'robosuite'],
    feature: { video: '/media/lift.mp4', poster: '/media/lift.jpg', image: '/media/wm-predictions.webp', alt: 'Left: a behavior-cloning rollout lifting a red cube. Right: five real future frames above five frames a world model imagined from the same start.' },
  },
  {
    slug: 'robot-learning',
    title: 'Visuomotor robot learning',
    kicker: 'Diffusion policies, movement primitives and DAgger in simulation',
    summary:
      'Three robot-learning problems built end to end: a diffusion policy for nut assembly, motion primitives that catch a thrown ball, and an interactive imitation loop that teaches a car to drive.',
    year: '2026',
    context: 'Course projects · University of Toronto',
    tags: ['DDPM', 'DMPs', 'DAgger', 'MuJoCo', 'robomimic'],
    media: { src: '/media/ball-catch.mp4', poster: '/media/ball-catch.jpg', alt: 'A simulated mobile manipulator raising its arm to catch a thrown ball.', position: 'center 40%' },
  },
  {
    slug: 'tandem',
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
    title: 'BondLab',
    kicker: 'Fixed-income tools for everyday investors',
    summary:
      'A live site with eleven bond calculators on a tested bond-math engine: yields, duration, convexity and XIRR, kept current with weekly market updates.',
    year: '2026',
    context: 'Independent · live at bondlab.in',
    tags: ['Astro', 'TypeScript', 'Vitest'],
    media: { src: '/media/bondlab-loop.mp4', poster: '/media/bondlab-loop.jpg', alt: 'BondLab in use: a bond’s yield and risk measures, then its after-tax advantage over a bank fixed deposit.', position: 'center top' },
  },
  {
    slug: 'clutchcast',
    title: 'ClutchCast',
    kicker: 'A live voice commentator for Counter-Strike 2',
    summary:
      'Turns the game’s official telemetry into verified facts, then speaks short, grounded commentary and answers questions mid-match without touching the game.',
    year: '2026',
    context: 'Prototype · Higgs Realtime',
    tags: ['Real-time speech', 'Node.js', 'Python'],
    media: { src: '/media/clutchcast-hud.webp', alt: 'ClutchCast’s small heads-up display in four states: casting, listening, thinking and answering.', position: 'right center' },
  },
  {
    slug: 'mindscribe',
    title: 'MindScribe',
    kicker: 'Drafting session notes for mental-health clinicians',
    summary:
      'An LLM prototype that drafts session notes and intake summaries for a clinician to review, approve and save, with summaries across sessions.',
    year: '2026',
    context: 'Prototype · on GitHub',
    tags: ['Next.js', 'FastAPI', 'Supabase', 'Claude'],
    art: 'notes',
    href: 'https://github.com/PrakharC9/MindScribe',
  },
];

export const bySlug = (slug: string) => work.find((w) => w.slug === slug)!;
export const nextOf = (slug: string) => {
  const pages = work.filter((w) => !w.href);
  const i = pages.findIndex((w) => w.slug === slug);
  return pages[(i + 1) % pages.length];
};
