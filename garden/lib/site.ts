// What a site tells the garden about itself: `src/site.config.ts`
// exports one of these (`satisfies SiteConfig`). Nothing here names a site.

export type NavItem = {
  title?: string;
  /** An entry, as `collection/id` (`pages/essays`); its title is the item's unless `title` is set. */
  entry?: string;
  url?: string;
  children?: NavItem[];
};

type CollectionConfig = {
  title: string;
  /** The `pages` entry the collection hangs under: a section's landing page. Absent for `pages` itself. */
  landing?: string;
  /** The pages are articles: `og:type` article and a JSON-LD Article node. */
  article?: boolean;
  /** The section has its own feed at /<collection>/feed.xml. */
  feed?: boolean;
  /** How listings order the pages: newest first, or by their `order` field. */
  order: 'date' | 'order';
  /**
   * What the section's Explorer folder holds: every page (`all`, the default), a group per year, a group per
   * `category` (`categories`, in order), or nothing (`none`: the landing page alone).
   */
  explorer?: 'all' | 'by-year' | 'by-category' | 'none';
  categories?: Record<string, string>;
  /** Post types (an entry's `type`), handle → title, the first the default. A collection with types is a stream of posts, like notes: its pages are paged by date and print no "last updated". */
  types?: Record<string, string>;
  /** The graph's colour for the pages: `--site-graph-<n>` (garden/styles/tokens.css); 5 otherwise, as the site's own pages. */
  graphColour?: 1 | 2 | 3 | 4 | 5;
};

export type SiteConfig = {
  name: string;
  url: string;
  /** `en_MY`: Open Graph's locale. */
  locale: string;
  lang: string;
  /**
   * Public paths: the logo (the owner's portrait, which the JSON-LD names as the Person's `image`; the header draws
   * the garden's assets/portrait.jpg) and the favicon.
   */
  logo: string;
  favicon: string;
  footerText: string;
  collections: Record<string, CollectionConfig>;
  navigation: { explorer: NavItem[]; header: NavItem[] };
  /** Old addresses and where they go: Astro writes each as a meta-refresh page (garden/config.mjs). */
  redirects?: Record<string, string>;
  /** The owner's other site (the portfolio links it). */
  otherSite: { name: string; url: string };
  seo: {
    defaultDescription: string;
    /** Who is behind the site, for the JSON-LD: a Person, named as the site is. */
    publisher: {
      alternateName?: string[];
      jobTitle?: string;
      /** The Person's employers, as Organizations. */
      worksFor?: { name: string; url: string }[];
      sameAs?: string[];
    };
  };
  marketing: { gtmId?: string };
};

/** The absolute address of a path on a site; the home page is the bare site URL. */
export function absolute(siteUrl: string, path: string): string {
  return siteUrl.replace(/\/$/, '') + (path === '/' ? '' : path);
}

/** Whether an address leaves the site: http(s) on another host. */
export function isExternal(href: string, siteUrl: string): boolean {
  try {
    const url = new URL(href);
    return (url.protocol === 'http:' || url.protocol === 'https:') && url.host !== new URL(siteUrl).host;
  } catch {
    return false;
  }
}

/** An address's path, so a relative and an absolute address to one page match. */
export function pathOf(url: string): string {
  const path = url.startsWith('http') ? new URL(url).pathname : url.split(/[?#]/)[0]!;
  return path.replace(/\/$/, '') || '/';
}

/** A page's share card (og.png.ts, og/[...uri].png.ts): /og.png for the home page, /og/{path}.png for the rest. */
export const cardUrl = (path: string): string => (path === '/' ? '/og.png' : `/og${path}.png`);
