// The share card, drawn as the site's pages are: on the dark ground, the
// page's place as a path (`~/essays`, as the status line has it), the title
// with the headings' yellow block cursor after it, and the owner's portrait,
// name and domain along the bottom. satori lays it out, resvg rasterises
// it. The fonts (the Aporetic woff2 files as TTF, assets/fonts/ttf), the
// portrait and the colours (styles/tokens.css) are inlined by Vite, so
// nothing is read by path.
import { Resvg } from '@resvg/resvg-js';
import satori from 'satori';
import bold from '../assets/fonts/ttf/aporetic-sans-bold.ttf?inline';
import extrabold from '../assets/fonts/ttf/aporetic-sans-extrabold.ttf?inline';
import regular from '../assets/fonts/ttf/aporetic-sans-regular.ttf?inline';
import portrait from '../assets/portrait.jpg?inline';
import tokens from '../styles/tokens.css?raw';
import { cardColoursFrom } from './cardColours.ts';

const CARD = { width: 1200, height: 630, padding: 80 };
const PALETTE = cardColoursFrom(tokens);

export type CardInput = { path: string; title: string; name: string; domain: string };

/** A `?inline` import is a data URL; satori wants the bytes. */
const bytes = (dataUrl: string) => Buffer.from(dataUrl.slice(dataUrl.indexOf(',') + 1), 'base64');
const FONTS = [
  { name: 'Aporetic Sans', data: bytes(regular), weight: 400 as const, style: 'normal' as const },
  { name: 'Aporetic Sans', data: bytes(bold), weight: 700 as const, style: 'normal' as const },
  { name: 'Aporetic Sans', data: bytes(extrabold), weight: 800 as const, style: 'normal' as const },
];

const el = (type: string, style: Record<string, unknown>, children?: unknown) => ({ type, props: { style, children } });

/** The title word by word, so the cursor can follow the last one wherever it wraps; long titles set smaller. */
function title(text: string) {
  const size = text.length > 60 ? 60 : 76;
  const words = text.split(/\s+/);
  const word = (w: string) => el('div', { display: 'flex' }, w);
  const cursor = el('div', {
    width: size * 0.5,
    height: size * 0.85,
    marginLeft: size * 0.2,
    background: PALETTE.accent,
  });
  const last = el('div', { display: 'flex', alignItems: 'center' }, [word(words.at(-1)!), cursor]);
  return el(
    'div',
    {
      display: 'flex',
      flexWrap: 'wrap',
      alignItems: 'center',
      columnGap: size * 0.3,
      rowGap: size * 0.1,
      fontSize: size,
      fontWeight: 800,
      lineHeight: 1.1,
      letterSpacing: -1,
      color: PALETTE.heading,
    },
    [...words.slice(0, -1).map(word), last],
  );
}

export async function renderCard(card: CardInput): Promise<Buffer> {
  const tree = el(
    'div',
    {
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      boxSizing: 'border-box',
      width: CARD.width,
      height: CARD.height,
      padding: CARD.padding,
      background: PALETTE.background,
      fontFamily: 'Aporetic Sans',
    },
    [
      el('div', { display: 'flex', fontSize: 30, fontWeight: 700, color: PALETTE.accent }, card.path),
      title(card.title),
      el('div', { display: 'flex', alignItems: 'center', gap: 24 }, [
        {
          type: 'img',
          props: { src: portrait, width: 88, height: 88, style: { borderRadius: 44, objectFit: 'cover' } },
        },
        el('div', { display: 'flex', flexDirection: 'column', gap: 4 }, [
          // The home page's title is the name already.
          card.name === card.title
            ? null
            : el('div', { display: 'flex', fontSize: 32, fontWeight: 700, color: PALETTE.heading }, card.name),
          el('div', { display: 'flex', fontSize: 26, color: PALETTE.muted }, card.domain),
        ]),
      ]),
    ],
  );
  const svg = await satori(tree as never, { width: CARD.width, height: CARD.height, fonts: FONTS });
  return new Resvg(svg, { fitTo: { mode: 'width', value: CARD.width } }).render().asPng();
}
