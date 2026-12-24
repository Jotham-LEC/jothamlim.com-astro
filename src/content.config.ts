// jothamlim.com's collections: the fields every page has (with Astro's
// `image()` for its picture), the `seo` block, a dated collection's date and
// the loader, then each collection; the enums come from site.config.ts.
import { defineCollection, type SchemaContext } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { outlets, site } from './site.config.ts';

/** The SEO group: a title and description of its own, where it was first published, and `profile` for a home page about a person. */
const seo = z
  .object({
    title: z.string(),
    description: z.string(),
    canonical: z.url(),
    og_type: z.enum(['profile']),
  })
  .partial()
  .strict();

const dated = { date: z.coerce.date() };

/** Every page's fields: title, description, a picture (a file under src/assets, optimised by Astro), dates, draft, seo. */
const base = (image: SchemaContext['image']) => ({
  title: z.string().min(1),
  description: z.string().optional(),
  image: image().optional(),
  updated: z.coerce.date().optional(),
  draft: z.boolean().default(false),
  seo: seo.default({}),
});

const loader = (name: string) => glob({ pattern: '**/*.md', base: `./src/content/${name}` });

const pages = defineCollection({
  loader: loader('pages'),
  schema: ({ image }) =>
    z
      .object({
        ...base(image),
        order: z.number().int(),
      })
      .strict(),
});

const essays = defineCollection({
  loader: loader('essays'),
  schema: ({ image }) => z.object({ ...base(image), ...dated }).strict(),
});

// A note's type is `photo` when it shows a picture or video, else `text` (site.config.ts `types`).
const notes = defineCollection({
  loader: loader('notes'),
  schema: ({ image }) =>
    z
      .object({ ...base(image), ...dated, type: z.enum(Object.keys(site.collections.notes.types)).default('text') })
      .strict(),
});

// The portfolio. `role` is what I did, `client` who it was for, and `ai` whether AI helped make it
// (`none` says it did not; unset says nothing): components/ProjectFacts.astro prints them.
const projects = defineCollection({
  loader: loader('projects'),
  schema: ({ image }) =>
    z
      .object({
        ...base(image),
        ...dated,
        category: z.enum(Object.keys(site.collections.projects.categories)),
        order: z.number().int().optional(),
        role: z.string().optional(),
        client: z.string().optional(),
        ai: z.enum(['assisted', 'none']).optional(),
      })
      .strict(),
});

const publications = defineCollection({
  loader: loader('publications'),
  schema: ({ image }) => z.object({ ...base(image), ...dated, outlet: z.enum(Object.keys(outlets)) }).strict(),
});

export const collections = { pages, essays, notes, projects, publications };
