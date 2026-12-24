// @ts-check
// The Astro config. Relative paths, not aliases: this file is what sets Vite up.
import { defineConfig, fontProviders } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import pagefind from 'astro-pagefind';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { wikiRehypePlugins, wikiRemarkPlugins } from './src/lib/markdown/index.ts';
import { codeBlock } from './src/lib/markdown/shiki-code-block.ts';
import { scanEntries, siteIndex } from './src/lib/scan.ts';
import { sitemapOptions } from './src/lib/sitemap.ts';
import { site } from './src/site.config.ts';

/**
 * One self-hosted face (SIL OFL, assets/fonts/LICENSE.md): Aporetic, subset to Latin.
 * @param {string} file
 * @param {number} weight
 * @param {'normal' | 'italic'} style
 * @returns {{ weight: number, style: 'normal' | 'italic', src: [URL] }}
 */
const font = (file, weight, style) => ({
  weight,
  style,
  src: [new URL(`./src/assets/fonts/${file}.woff2`, import.meta.url)],
});

const root = new URL('.', import.meta.url);
// The link index (`[[Title]]`), from the content on disk: read once in a build, on every render in dev.
const index = siteIndex(root, site);

export default defineConfig({
  site: site.url,
  trailingSlash: 'never',
  build: { format: 'file' },
  // Two page files for one address (a page in [slug].astro's list that has its own file too) fail the build.
  prerenderConflictBehavior: 'error',
  markdown: {
    processor: unified({
      gfm: true,
      // `--`, `...` and straight quotes stay as typed.
      smartypants: false,
      remarkPlugins: wikiRemarkPlugins({ index }),
      rehypePlugins: wikiRehypePlugins({ siteUrl: site.url }),
    }),
    // Shiki in both modes (styles/components.css picks the colour by light-dark()), each block in its chrome.
    syntaxHighlight: { type: 'shiki' },
    shikiConfig: {
      themes: { light: 'gruvbox-light-soft', dark: 'gruvbox-dark-soft' },
      defaultColor: false,
      transformers: [codeBlock()],
    },
  },
  integrations: [sitemap(sitemapOptions(scanEntries(root, site), site)), pagefind()],
  vite: { plugins: [tailwindcss()] },
  // Aporetic Sans for the shell and headings (400 and 700 with italics, 800 for headings), Aporetic Sans Mono
  // for code; layouts/Layout.astro loads them. Prose is in the system sans (styles/site.css `--font-prose`).
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'Aporetic Sans',
      cssVariable: '--font-aporetic-sans',
      fallbacks: ['ui-sans-serif', 'system-ui', 'sans-serif'],
      options: {
        variants: [
          font('aporetic-sans-regular', 400, 'normal'),
          font('aporetic-sans-italic', 400, 'italic'),
          font('aporetic-sans-bold', 700, 'normal'),
          font('aporetic-sans-bold-italic', 700, 'italic'),
          font('aporetic-sans-extrabold', 800, 'normal'),
        ],
      },
    },
    {
      provider: fontProviders.local(),
      name: 'Aporetic Sans Mono',
      cssVariable: '--font-aporetic-mono',
      fallbacks: ['ui-monospace', 'monospace'],
      options: { variants: [font('aporetic-sans-mono-regular', 400, 'normal')] },
    },
  ],
  // Old addresses (site.config.ts `redirects`): Astro writes each as a meta-refresh page.
  redirects: site.redirects ?? {},
});
