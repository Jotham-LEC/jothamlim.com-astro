// The pages either side of one: a post in a collection with `types`, such
// as a note (every post by date, older first), or a page of a collection the
// Explorer groups by category (its order: category by category, by `order`,
// then A–Z). Published pages of the same collection only; any other page
// has neither.
import { sortOldestFirst, type SiteEntry } from './entry.ts';
import { groupByCategory } from './explorer.ts';
import type { SiteConfig } from './site.ts';

type Neighbours = { previous: SiteEntry | null; next: SiteEntry | null };

function around(ordered: SiteEntry[], page: SiteEntry): Neighbours {
  const index = ordered.findIndex((p) => p.id === page.id);
  if (index === -1) return { previous: null, next: null };
  return { previous: index > 0 ? ordered[index - 1]! : null, next: ordered[index + 1] ?? null };
}

export function pager(page: SiteEntry, live: SiteEntry[], site: SiteConfig): Neighbours {
  const config = site.collections[page.collection];
  const own = live.filter((p) => p.collection === page.collection);
  if (config?.types) return around(sortOldestFirst(own), page);
  if (config?.explorer === 'by-category')
    return around(
      groupByCategory(own, config.categories ?? {}, (e) => e).flatMap((c) => c.entries),
      page,
    );
  return { previous: null, next: null };
}
