# jothamlim.com (Astro)

An Astro 7 site: the owner's digital garden, Markdown content collections
with a garden layer on top (Explorer, `[[wiki links]]`, backlinks, graph, ⌘K
search, feeds, sitemap, JSON-LD, share cards). Content is Markdown edited by
hand or in Pages CMS (`.pages.yml`, which commits to the repo like anyone
else), reviewed with `astro preview`, served by a Cloudflare Worker. Every
page is prerendered and served as a static asset: there is no server code
and no adapter. Everything else is what Astro ships; the custom parts are
listed under "What is custom".

The owner's business site, cothinking.com.my, began in the same repository
(`cothinking-astro`, archived) and is now its own, `cothinking.com.my-astro`,
which still keeps the shared layer in its own `garden/`. This site has
folded its copy into `src/` and dropped what only that site used, so the
two have diverged: a fix wanted on both is made in both, by hand.

## Map

```
package.json           one package: the scripts, Astro and its dependencies
astro.config.mjs       the Astro config: the Markdown pipeline, the fonts, the sitemap, Pagefind, the redirects
wrangler.jsonc         the Worker
.pages.yml             Pages CMS: the collections and their fields, the body a Markdown code editor (tests/pages-cms.test.ts keeps it in step)
src/
  site.config.ts       the site: name, URL, collections, navigation, redirects, SEO, GTM (`satisfies SiteConfig`)
  content.config.ts    the collections' schemas (zod, strict): the base fields, the seo block, the loader, each collection
  content/<collection>/<id>.md   the pages
  lib/                 plain TypeScript (tests cover it): see "How a page is built"
  lib/markdown/        the remark/rehype plugins and the Shiki transformer
  pages/               one file per address: the views, [slug].astro for the plain pages, the 404, feeds, graph.json, llms.txt, robots.txt and share cards
  components/          the .astro components; layouts/Layout.astro is the shell
  scripts/             one TypeScript module per client behaviour, each imported by the component that owns the markup
  styles/              site.css (Tailwind and its @source folders), tokens.css (the only colours), shell.css (the grid and its states), components.css
  assets/              fonts (woff2 for the pages, ttf for the cards), icons (SVG components), portrait.jpg (the header, the share cards), media/ (the pictures the content embeds; Astro optimises them all)
public/                what is served as is: PDFs and their previews, the SVG diagram pairs, favicons, _headers, and /media/profile-400.jpg (a stable URL for the JSON-LD and the home page)
tests/                 markdown, garden (the lib on a made-up site), site (the real site), tokens, pages-cms; build.test.ts (reads dist/); smoke.mjs (Playwright against the preview)
scripts/               snapshot.mjs and diff-snapshot.mjs: compare two builds page by page; note.mjs: `npm run note "Text"`
```

## How a page is built

`src/pages/essays/[slug].astro` gets the entry with Astro's
`getCollection`/`render` and hands it to `<Entry entry={entry}>`
(`components/Entry.astro`: breadcrumbs, title, outline, body, pager,
rail), which renders inside `layouts/Layout.astro` (the shell) with the head
from `lib/seo.ts`.

- **The model** is `lib/entry.ts`: every content entry becomes a
  `SiteEntry` (address, title, dates, body, the opening paragraphs, and the
  fields lib reads, `null` where an entry has none) through `toSiteEntry`.
  `lib/load.ts` `garden()` loads them once per build: `live` (published),
  `siteEntryOf(astroEntry)`, `explorer`, `graph`, `htmlOf()`. `SiteEntry` stays
  inside `lib/` and the shared components (Entry, Layout, Rail…): **a view works on Astro
  entries** (`CollectionEntry<'x'>`, `entry.data.*`; any collection's is
  `AstroEntry`, `lib/load.ts`), gets an address from
  `urlOf(entry)` (`lib/load.ts`), and hands the entry to `<Entry entry>` or
  `<Layout entry>`, which look up the rest; no view awaits `garden()`
  (the feed endpoints do, to hand it to `lib/feed.ts`).
  `descriptionOf(entry)` (`lib/entry.ts`) is what a page is about everywhere:
  the head, llms.txt and listing cards. A view gets it with
  `describeEntry(entry)` (`lib/load.ts`), the one bridge from an Astro entry to
  its SiteEntry, since the opening paragraphs exist only there; for order it
  sorts on `entry.data` (`order`, the title with `naturalCompare`).
- **The config is imported from one place**, `site.config.ts`, by every
  component, page and the Astro config; `lib/` functions take it as a
  parameter (typed `SiteConfig`, `lib/site.ts`), so the tests can hand them a
  made-up site. `garden()` loads every collection the config lists. A
  collection's `landing` makes it a section under that page (its
  pages live at `/<landing>/<id>`), `article`, `feed`, `order`, `explorer`
  (`all`, `by-year`, `by-category`, `none`), `categories`, `types` (a
  collection with types is a stream of posts: paged by date, no "last
  updated") and `graphColour` say the rest. A `by-category` collection's pages go by
  `order`, then A–Z, within each category, and the pager walks them in that
  order. One collection is named in code, `pages`
  (the plain pages: `pages/home` is `/`, a landing page is a `pages` entry,
  the palette lists them first); every other one is the config's.
- **Addresses** come from `makeUrlOf(site)` (`lib/entry.ts`): `pages/home` is
  `/`, a page is `/<id>`, any other entry `/<landing>/<id>`. It is pure, so the
  Astro config and the tests use it too. `[[wiki links]]` resolve against the
  link index (`lib/linkIndex.ts` `linkIndex`: lower-cased title → path)
  scanned off `src/content` with
  Astro's own front-matter reader (`lib/scan.ts` `siteIndex`): once per build,
  on every render in `astro dev`. The scan exists because the Markdown
  plugins are set up with the Astro config, before the collections load. A
  page on the other site is linked by its full address, as any other site is, and
  nothing checks that it exists. `garden()` builds the graph from the same
  index; the content check builds its own from the raw files. The sitemap lists what `inSitemap` (`seo.ts`)
  allows, as llms.txt does.
- **The Markdown pipeline** (`lib/markdown/index.ts`, in `astro.config.mjs`): remark
  `wiki-links`; rehype `external-links`, `clean-heading-ids` (GitHub-style, emoji
  cleaned; Astro keeps them), `callouts`, `excerpt` (the first paragraphs, for
  descriptions), `heading-anchors` (the icon is CSS). Astro does the rest:
  GFM, Shiki in both themes inside the chrome `shiki-code-block.ts` draws, raw
  HTML, images, `headings`. `astro.config.mjs` sets `markdown.processor: unified()`
  instead of Astro 7's default Sätteri, because these are remark
  and rehype plugins.
- **Panels and dialogs** are the platform's: the Explorer is
  `<aside id="explorer" popover>` (a drawer the header's `popovertarget`
  button opens, light-dismissed, no JS needed; the sticky column from lg:
  `styles/shell.css`); the palette is a
  `<dialog closedby="any">`, opened with `showModal()`, which puts an open
  drawer away. Reader mode is `<html data-hide-explorer data-hide-rail>`.
  The header's last `navigation.header` link is its one filled call to
  action; a WhatsApp link would be a green one. The status line's mode is CSS (READER from
  `html[data-hide-explorer]`, SEARCH from `body:has(#palette[open])`).
- **Imports are relative paths**; there are no aliases.
- **Never use `Astro.url`** for a page's address: `build.format: 'file'`
  makes it `/x.html`. Pass `path`.

| Behaviour | Script | Owned by |
| --- | --- | --- |
| theme toggle, reader mode | `theme.ts`, `reader.ts` | Header |
| folders, scroll, focus on open | `explorer.ts` | Explorer |
| ⌘K search (Pagefind), the Ctrl+K hint | `palette.ts`, `pagefind.ts` | Palette (NotFound uses pagefind too) |
| progress bar, scroll position | `progress.ts` | Statusline |
| scroll spy | `outline.ts` | Outline |
| zoom, heading links, code copy | `zoom.ts`, `heading-links.ts`, `code-copy.ts` | Prose |
| the local graph (d3-force) | `graph.ts` | Rail, so d3 ships only on rail pages |

Styles: `tokens.css` is the only file with a colour (`light-dark()` values;
the toggle sets `<html data-theme>`); `site.css` hands them to Tailwind v4
utilities; `shell.css` is the grid, the drawer, reader mode, the status
line's mode and `.light-only`/`.dark-only`; `components.css` styles markup no
component writes (plugins' output, raw HTML in content, what the scripts
build). The share cards read their four colours off `tokens.css`
(`lib/cardColours.ts`; `tests/tokens.test.ts` guards the lines' shape).

### The generated files

Besides the views, `src/pages/` holds these pages and endpoints.

| Address | File (`src/pages/`) | What |
| --- | --- | --- |
| `/404` | `404.astro` | the 404 page (`components/NotFound.astro`), which `wrangler.jsonc` serves for a missing page |
| `/feed.xml` | `feed.xml.ts` | the site feed, every dated collection (`lib/feed.ts`); a section's feed is `<section>/feed.xml.ts` |
| `/graph.json` | `graph.json.ts` | the pages and links the rail's graph draws (`lib/graph.ts`) |
| `/llms.txt` | `llms.txt.ts` | the site for language models (`lib/textFiles.ts`) |
| `/og.png` | `og.png.ts` | the home page's share card (`lib/ogCard.ts`) |
| `/og/<path>.png` | `og/[...uri].png.ts` | the share card of every other page without a picture of its own (`~/section`, the title, the portrait and name) |
| `/robots.txt` | `robots.txt.ts` | the base file: every crawler allowed, and the sitemap (`lib/textFiles.ts`); which bots to turn away is the zone's, not the repo's |

## Recipes

- **A page**: `src/content/<collection>/<id>.md` (`[a-z0-9-]` only) with
  `title`, `date` on a dated collection, optional `description`, `image`
  (a file under `src/assets/media`, referenced relatively), `updated`,
  `draft: true`, `seo` (`title`, `description`, `canonical`, `og_type`
  (only `profile`, on a person's home page)). Headings start at `##` (the check fails otherwise); `[[Title]]` links a page of
  the site, and the check fails on one that names no published page (a
  page on the other site takes its full address); `> [!NOTE] Title` is a
  callout; raw HTML is allowed
  (`<img class="wiki-logo-light">`/`-dark` pairs, `<figure class="wiki-pdf">`,
  `<a class="button">`).
- **A note**: a page in `src/content/notes/` (`/notes` lists every note),
  its id its date and minute (`2025-01-16-1314.md`; never only digits:
  `/notes/2` is a redirect from when the notes were paged), `type: photo`
  when it shows a picture or video (else `text`, the default); pictures under `src/assets/media/notes/`, a video under
  `public/media/notes/` as a raw `<video>`.
- **A project** (the portfolio): a page in
  `src/content/projects/` with `category` (`site.config.ts`
  `collections.projects.categories`, also `/projects`'s sections), and where
  they apply `order` within it, `role` (what the owner did), `client`, `ai`
  (`assisted` or `none`, printed as such) and `image` (its card and share
  image; wanted in campaigns, websites and videos, which are picture cards).
  Open with what it is and who it was for; the technical detail goes under
  "How it works". The Writing section and the Ultimate Circle card are
  written in `src/pages/projects/index.astro`.
- **A page with its own view**: a file in `src/pages/` that `getEntry`s the
  landing entry, and its id in `[slug].astro`'s `OWN` list (a page in both
  places fails the build: `prerenderConflictBehavior`).
- **A front-matter field**: the collection's schema in `content.config.ts`;
  views read `entry.data.<field>`; and its field in `.pages.yml` (a choice
  from `site.config.ts` listed there too: the test says when it is not). A
  field lib should read goes into `SiteEntry` and
  `toSiteEntry`.
- **A collection**: a schema in `content.config.ts`, its collection in
  `.pages.yml`, its entry in
  `site.config.ts` `collections`, a landing page and its `explorer` item, a
  page file for its route (`src/pages/<landing>/[slug].astro`), and the
  landing's own view (`src/pages/<landing>/index.astro`) with its id in
  `[slug].astro`'s `OWN` list. For a section feed, `feed: true` (the
  `<link rel="alternate">` to `/<collection>/feed.xml`, by the collection's
  name, not its landing) and the endpoint itself,
  `src/pages/<collection>/feed.xml.ts` (copy the essays one: an
  endpoint, not a view, so it passes `await garden()` to `feedOptions`). Its graph colour is `graphColour`, 1 to 5, the
  `--site-graph-<n>` tokens in `styles/tokens.css` (5 is the site's own
  pages); a sixth would be a token there, its `--color-graph-6` line in
  `styles/site.css` and its class in `scripts/graph.ts` `COLOURS`.
- **A behaviour**: a `scripts/<name>.ts` exporting `init<Name>()`, imported
  by a `<script>` in the component that owns the markup. `init<Name>()`
  only finds the markup and binds the listeners; the handlers are
  module-level functions, over one small state object where they share
  one (`palette.ts` `Palette`,
  `graph.ts` `Pointer`, `outline.ts` `Outline`), or over the element
  (`explorer.ts`). Talk to another
  component through the platform (`showModal()`, `hidePopover()`).
## Commands

```sh
npm run check         # astro sync, astro check (0 errors expected)
npm test              # vitest: the markdown pipeline, the lib, the site's content, navigation and redirects (check.ts), tokens, and dist/ when built
npm run build         # the site into dist/
npm run build:force   # the same, with Astro's content cache cleared: after changing a Markdown plugin (see Verify)
npm run dev           # astro dev at :4321
npm run preview       # the last build at :4331
npm run stop          # stops a dev or preview server started with --background
npm run smoke         # Playwright against the preview
npm run format        # prettier
npm run note "Text"   # a new note, named for the local minute; prints its path
```

## Verify

`npm run check && npm test && npm run build:force`, then `npm run preview` and
`npm run smoke` (Playwright against the preview). Install its
Chromium once, matching the `playwright` pin in `package.json`, with
`npx playwright install chromium`. For a refactor:
`node scripts/snapshot.mjs before.json`, change, build,
`node scripts/snapshot.mjs after.json`, then
`node scripts/diff-snapshot.mjs before.json after.json --allow allow.txt`
(`<url-glob> <field>` lines, the fields including `head` (every `<meta>`),
`jsonld` and `body` (the text of `<main>`); `files`, `feeds`, `graph`,
`llms`… whole).

Two Astro behaviours to know: rendered Markdown is cached until the file or
the config changes, so after changing a plugin run `npm run build:force` (deploys always
force); and a page's `[[wiki link]]` to a renamed page refreshes in dev
when that page is next saved (or on restart), as its render is cached too.

## Deploy

The site is a Worker (`wrangler.jsonc`: `not_found_handling: "404-page"`,
`html_handling: "drop-trailing-slash"`), a Custom Domain at jothamlim.com in
the owner's account (`account_id`): static assets only (`dist/`), no script.
**Every push to `main` deploys it** (`.github/workflows/deploy.yml`: check, a
forced build, the tests (after the build, so the ones that read it run), then
`wrangler deploy`, with the repository secret `CLOUDFLARE_API_TOKEN`, a token
scoped to Workers Scripts; pull requests only build). CI is the only way to
deploy: there is no manual deploy script; to ship, merge to `main`.
`public/_headers` caches `/_astro/*` a year (pages are revalidated) and
sets the security headers on every response (HSTS without subdomains,
`nosniff`, a referrer policy, `SAMEORIGIN` framing, a same-origin opener
policy, a permissions policy, and a CSP that leaves scripts alone:
`frame-ancestors`, `base-uri`, `object-src`, `upgrade-insecure-requests`).

## Glossary

| Term | Meaning |
| --- | --- |
| **SiteEntry** | lib's own shape for any entry of the site: address, title, dates, body, opening paragraphs and the fields lib reads (`lib/entry.ts`). |
| **AstroEntry** | `CollectionEntry<CollectionKey>`: an entry as Astro returns it, from any collection; what the site's views hold and hand to `<Entry>`/`<Layout>` (`lib/load.ts`). |
| **`garden()`** | The one thing a component awaits: the published entries, the Explorer and the graph, built once per build (`lib/load.ts`). |
| **`live`** | `garden().live`: the published entries (no `draft: true`), the ones a reader can see. |
| **Landing page** | The `pages` entry a section hangs under (`/essays` for the essays); a collection's `landing` in `site.config.ts` names it. |
| **Section** | A collection with a landing page: its pages are children in breadcrumbs, the Explorer and the graph. |
| **Rail** | The right-hand column about the current page: graph, outline, "Linked from" (`components/Rail.astro`). |
| **Explorer** | The site as one tree on the left, from `navigation.explorer` plus each section's pages (`lib/explorer.ts`). |
| **Link index** | Lower-cased title → path over the site's published pages: what `[[Title]]` resolves against (`lib/linkIndex.ts`). |
| **`OWN`** | The list in `src/pages/[slug].astro` of the `pages` entries with a view of their own file (the home page, the landings); `[slug].astro` builds the rest. |

## What is custom, and deviations

Custom: `lib/*`, the Markdown plugins, the scripts, the
satori share cards, the smoke tests, the snapshot scripts. Native: content
collections, `render()`, `getStaticPaths`/`paginate`, endpoints, `redirects`
(meta-refresh pages, status 200, by the owner's choice), the fonts API, `<Image>`, Shiki,
`@astrojs/sitemap`, `@astrojs/rss`, Pagefind
(`astro-pagefind`), Tailwind through Vite, popovers and dialogs.

Deviations from the old Laravel sites: the notes are one page, not `?page=2`;
heading ids are GitHub-style; `og:image` is a satori card or the entry's own
optimised image; feeds carry the page's HTML; no PDF redirects; the search is
Pagefind; the sitemap is `/sitemap-index.xml`; the 404's host, path and
suggestions are filled in by the browser; an image's title is not a caption.
