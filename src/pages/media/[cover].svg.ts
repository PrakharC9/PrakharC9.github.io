import type { APIRoute } from 'astro';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import Cover from '../../components/Cover.astro';
import { work } from '../../data/work';

// Emit an independent, cacheable SVG for each illustrated project at build time.
export function getStaticPaths() {
  return work.filter(item => item.archive).map(item => ({ params: { cover: item.slug } }));
}

export const GET: APIRoute = async ({ params }) => {
  const container = await AstroContainer.create();
  const svg = await container.renderToString(Cover, { props: { slug: params.cover } });
  return new Response(svg, { headers: { 'Content-Type': 'image/svg+xml; charset=utf-8' } });
};
