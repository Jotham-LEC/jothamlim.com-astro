# jothamlim.com

The source of [jothamlim.com](https://jothamlim.com): an [Astro](https://astro.build)
site, the owner's digital garden. `garden/` is the layer that makes it one
(Explorer, wiki links, backlinks, graph, search); `src/` is the site.

## Quick start

You need Node 22.23.4 or newer (what Astro 7.4 requires; CI uses 24) and npm.

```sh
npm install
npm run dev          # http://localhost:4321
```

## Write a page

A page is a Markdown file in `src/content/<collection>/`, named with
lower-case letters, digits and dashes: that name is its address. For an
essay:

```md
---
title: Why I write
date: 2026-10-22
description: One line, for search results and the share card.
image: ../../assets/media/essays/why-i-write/cover.jpg
---

## The reason

Link the site's other pages by title: [[Writing shorter]], or by
their file, which Emacs follows with C-c C-o: [Writing shorter](../notes/writing-shorter.md).
```

Pictures go under `src/assets/media/` and are referenced with a relative
path; Astro resizes and optimises them. `draft: true` keeps a page out of the
build. `npm run note "Text"` writes a new note.

## Check, build, deploy

```sh
npm run check        # types
npm test             # the code, and every page's links and references
npm run build        # the site into dist/
npm run preview      # the build at :4331
```

There is no manual deploy: every push to `main` checks, builds, tests and
deploys the site to Cloudflare (`.github/workflows/deploy.yml`).

## Where to go next

`AGENTS.md` is the map: how a page is built, what the garden is, the
recipes for a new page, collection or behaviour, and how to verify a change.
