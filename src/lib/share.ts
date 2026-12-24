// What a page's generated share card says: where the page sits, as a path
// from the home page (`~`, `~/essays`), its title, and whose site it is.
import type { SiteEntry } from './entry.ts';
import type { CardInput } from './ogCard.ts';
import { ogTitle } from './seo.ts';
import type { SiteConfig } from './site.ts';

export function cardFor(page: SiteEntry, site: SiteConfig, live: SiteEntry[]): CardInput {
  const parent = page.url.split('/').slice(1, -1).join('/');
  return {
    path: parent ? `~/${parent}` : '~',
    title: ogTitle({ page, path: page.url, site, live }),
    name: site.name,
    domain: new URL(site.url).host,
  };
}
