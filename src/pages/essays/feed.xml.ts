// The essays feed (src/lib/feed.ts).
import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { garden } from '../../lib/load.ts';
import { feedOptions } from '../../lib/feed.ts';
import { site } from '../../site.config.ts';

export const GET: APIRoute = async () => rss(await feedOptions('essays', site, await garden()));
