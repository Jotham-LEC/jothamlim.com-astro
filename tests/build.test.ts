// jothamlim.com's built site (dist/, from `npm run build`): what only shows once Astro has
// put the pages together. Skipped, loudly, when there is no build.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const dist = path.resolve(__dirname, '../dist');
const built = fs.existsSync(path.join(dist, 'index.html'));
if (!built) console.warn('dist/ is missing: run `npm run build` first; the build tests are skipped.');
const read = (file: string) => fs.readFileSync(path.join(dist, file), 'utf8');
describe.skipIf(!built)('the build', () => {
  it('prints Google Tag Manager from the Marketing settings, head and body', () => {
    const html = read('index.html');
    const head = html.slice(0, html.indexOf('<title>'));
    expect(head).toContain("(window,document,'script','dataLayer',\"GTM-M5NLR7CX\")");
    expect(html).toMatch(
      /<body[^>]*><noscript><iframe src="https:\/\/www\.googletagmanager\.com\/ns\.html\?id=GTM-M5NLR7CX"[^>]*title="Google Tag Manager"><\/iframe><\/noscript>/,
    );
  });

  it('loads at most one image of the notes stream eagerly', () => {
    const stream = read('notes.html').split('data-stream')[1] ?? '';
    expect(stream.match(/fetchpriority="high"/g)?.length ?? 0).toBeLessThanOrEqual(1);
  });
});
