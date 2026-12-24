// The index behind a page's links to other pages: each published page's
// path by its lower-cased title (what `[[Title]]` names). Titles are unique
// (check.ts enforces it). A page on another site is linked by its full
// address, as any other link.
import type { SiteEntry } from './entry.ts';

export type LinkIndex = {
  /** Lower-cased title → path. */
  titles: Record<string, string>;
};

export const normaliseTitle = (title: string): string => title.replace(/\\$/, '').trim().toLowerCase();

/** The index of the pages given: always the published ones. */
export function linkIndex(live: SiteEntry[]): LinkIndex {
  const index: LinkIndex = { titles: {} };
  for (const e of live) index.titles[normaliseTitle(e.title)] = e.url;
  return index;
}

export function resolveTitle(index: LinkIndex, title: string): string | null {
  return index.titles[normaliseTitle(title)] ?? null;
}
