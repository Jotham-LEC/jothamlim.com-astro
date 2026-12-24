// What an entry's page says about the entry beyond its fields: its section
// and that section's feed, whether it is a post (a collection with `types`,
// such as notes) or the home page, where it
// was first published (`seo.canonical`), the eyebrow (date and reading
// time, on a section's pages only).
import { day } from './dates.ts';
import { isSectionPage, sectionOfLanding, type SiteEntry } from './entry.ts';
import { readTime } from './readTime.ts';
import type { SiteConfig } from './site.ts';

export type PageInfo = {
  section: string | null;
  /** The section's title (`Essays`), for the search index. */
  sectionTitle: string | null;
  /** The section's feed, for the page's <link rel="alternate">. */
  feed: { title: string; url: string } | null;
  isNote: boolean;
  isHome: boolean;
  source: string | null;
  sourceDate: string;
  readTime: number | null;
  eyebrow: string | null;
};

/** A feed's title and address: the site's, or one section's. */
export function feedOf(section: string | null, site: SiteConfig): { title: string; url: string } {
  return {
    title: section ? `${site.name} — ${site.collections[section]?.title ?? section}` : site.name,
    url: section ? `/${section}/feed.xml` : '/feed.xml',
  };
}

export function pageInfo(entry: SiteEntry, site: SiteConfig): PageInfo {
  const child = isSectionPage(entry, site);
  const section = child ? entry.collection : sectionOfLanding(entry, site);
  const feed = section && site.collections[section]?.feed ? feedOf(section, site) : null;
  const source = entry.seo.canonical ?? null;
  const dayText = entry.date ? day(entry.date) : null;
  const text = entry.body.trim();
  const minutes = text !== '' ? readTime(text) : null;
  return {
    section,
    sectionTitle: section ? (site.collections[section]?.title ?? section) : null,
    feed,
    isNote: site.collections[entry.collection]?.types !== undefined,
    isHome: entry.url === '/',
    source,
    sourceDate: source && dayText ? `, ${dayText}` : '',
    readTime: minutes,
    eyebrow: child && dayText ? `${dayText}${minutes ? ` · ${minutes} min read` : ''}` : null,
  };
}
