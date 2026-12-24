// /og/{path}.png: the share card of every page but the home page (og.png.ts)
// that has no picture of its own (lib/seo.ts shares the picture instead).
import type { APIRoute, GetStaticPaths } from 'astro';
import { garden } from '../../lib/load.ts';
import { site } from '../../site.config.ts';
import { cardFor } from '../../lib/share.ts';
import { renderCard } from '../../lib/ogCard.ts';

export const getStaticPaths = (async () => {
  const { live } = await garden();
  return live
    .filter((p) => p.url !== '/' && !p.image)
    .map((p) => ({ params: { uri: p.url.slice(1) }, props: { page: p } }));
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) => {
  const { live } = await garden();
  const png = await renderCard(cardFor(props.page, site, live));
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
