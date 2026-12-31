// The share image for each page, written to /og/<slug>.png at build time. The
// soundboard's shows its cards, so it is a picture in public/og/ instead.
import type { APIRoute, GetStaticPaths } from 'astro';
import { renderOg, type OgInput } from '../../lib/og';
import { data, clean } from '../../lib/canonical';
import { absolute } from '../../lib/urls';

const name = data.person.name;
const site = absolute('/').replace(/^https?:\/\//, '').replace(/\/$/, '');

const cards: Record<string, OgInput> = {
  default: {
    title: name,
    subtitle: clean(data.research_statement.short),
    site,
    photo: { file: 'me.jpg', left: 645, top: 75, width: 480, height: 480 },
  },
  research: {
    title: 'Research',
    subtitle: 'Protein design, hydrogels for the heart, leukemia cell states, gene expression, antibodies, and circular RNA.',
    name,
    site,
    // runs off the right edge
    photo: { file: 'fig-cardiac.png', left: 610, top: 118, width: 800, height: 395 },
  },
  me: {
    title: 'Baseball',
    subtitle: 'Pitching, the Cardinals, and playing since I was four.',
    name,
    site,
    photo: { file: 'me-kid.jpg', left: 729, top: 0, width: 471, height: 630 },
  },
};

export const getStaticPaths: GetStaticPaths = () =>
  Object.entries(cards).map(([slug, card]) => ({ params: { slug }, props: { card } }));

export const GET: APIRoute = async ({ props }) => {
  const png = await renderOg(props.card as OgInput);
  return new Response(new Uint8Array(png), {
    headers: { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=31536000, immutable' },
  });
};
