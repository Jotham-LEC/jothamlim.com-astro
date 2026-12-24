// The Markdown pipeline, for garden/config.mjs (and the tests): the remark
// and rehype plugins in the order the HTML depends on, around Astro's own
// processor (GFM, Shiki, raw HTML, images, headings).
import type { RehypePlugins, RemarkPlugin, RemarkPlugins } from '@astrojs/markdown-remark';
import type { Element } from 'hast';
import rehypeExternalLinks from 'rehype-external-links';
import wikiLinkPlugin from 'remark-wiki-link';
import { isExternal } from '../site.ts';
import type { LinkIndex } from '../linkIndex.ts';
import rehypeCallouts from './rehype-callouts.ts';
import rehypeExcerpt from './rehype-excerpt.ts';
import rehypeHeadingAnchors from './rehype-heading-anchors.ts';
import rehypeCleanHeadingIds from './rehype-clean-heading-ids.ts';
import remarkWikiLinks from './remark-wiki-links.ts';

type PipelineOptions = { index: () => LinkIndex };

/** remark-wiki-link, parsing only: remark-wiki-links resolves the nodes. */
export const wikiLinkSyntax = (): [RemarkPlugin, unknown][] => [
  [
    wikiLinkPlugin as RemarkPlugin,
    { aliasDivider: '|', pageResolver: (name: string) => [name], hrefTemplate: (p: string) => p },
  ],
];

/** `[[Title]]` links, resolved against the link index. */
export function wikiRemarkPlugins({ index }: PipelineOptions): RemarkPlugins {
  return [...wikiLinkSyntax(), [remarkWikiLinks, { index }]];
}

/**
 * Markdown links that leave the site get `class="external-link"`, no rel, no
 * target. Raw HTML anchors in the content are still raw here, so they are
 * left alone.
 */
export const externalLinks = (siteUrl: string): RehypePlugins => [
  [
    rehypeExternalLinks,
    {
      rel: [],
      target: false,
      test: (el: Element) => typeof el.properties.href === 'string' && isExternal(el.properties.href, siteUrl),
      properties: (el: Element) => {
        const classes = Array.isArray(el.properties.className) ? el.properties.className.map(String) : [];
        return { className: classes.includes('external-link') ? classes : [...classes, 'external-link'] };
      },
    },
  ],
];

/**
 * The rehype plugins: external links; heading ids (GitHub-style, which
 * Astro's own pass keeps, so `headings` and the anchors agree); callouts; the
 * excerpt; then each heading made a link to itself. Astro parses the raw HTML
 * and optimises the images after these.
 */
export function wikiRehypePlugins({ siteUrl }: { siteUrl: string }): RehypePlugins {
  return [...externalLinks(siteUrl), rehypeCleanHeadingIds, rehypeCallouts, rehypeExcerpt, rehypeHeadingAnchors];
}
