// Share images: Satori lays out the card, resvg turns it into a PNG. Each one is
// the page's title beside one of the site's own pictures.
import fs from 'node:fs';
import path from 'node:path';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';

const W = 1200;
const H = 630;

const fontDir = path.join(process.cwd(), 'src/assets/og-fonts');
const font = (f: string) => fs.readFileSync(path.join(fontDir, f));

const fonts = [
  { name: 'Lato', data: font('lato-400.woff'), weight: 400 as const, style: 'normal' as const },
  { name: 'Lato', data: font('lato-700.woff'), weight: 700 as const, style: 'normal' as const },
];

const PAPER = '#f6f1e5';
const INK = '#1b1a17';
const INK3 = '#66635b';

/** A JPEG or PNG, and where it sits on the 1200 by 630 card. */
export interface OgPhoto {
  /** path from the root of the project */
  file: string;
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface OgInput {
  title: string;
  subtitle: string;
  /** Left out on the home page, where the title is the name already. */
  name?: string;
  site: string;
  photo: OgPhoto;
}

function dataUri(file: string): string {
  const type = file.endsWith('.png') ? 'image/png' : 'image/jpeg';
  const bytes = fs.readFileSync(path.join(process.cwd(), file));
  return `data:${type};base64,${bytes.toString('base64')}`;
}

const text = (children: string, style: Record<string, unknown>) => ({
  type: 'div',
  props: { style: { display: 'flex', ...style }, children },
});

export async function renderOg({ title, subtitle, name, site, photo }: OgInput): Promise<Buffer> {
  const { file, left, top, width, height } = photo;
  const tree = {
    type: 'div',
    props: {
      style: { width: W, height: H, display: 'flex', backgroundColor: PAPER, fontFamily: 'Lato', position: 'relative' },
      children: [
        {
          type: 'img',
          props: { src: dataUri(file), width, height, style: { position: 'absolute', left, top } },
        },
        {
          type: 'div',
          props: {
            style: {
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              width: left - 68 - 40,
              height: H,
              marginLeft: 68,
            },
            children: [
              text(title, { fontSize: 68, fontWeight: 700, lineHeight: 1.14, color: INK, letterSpacing: '-0.018em' }),
              text(subtitle, { fontSize: 28, lineHeight: 1.4, color: INK3, marginTop: 20, textWrap: 'balance' }),
              name && text(name, { fontSize: 28, fontWeight: 700, color: INK, marginTop: 40 }),
              text(site, { fontSize: 23, color: INK3, marginTop: name ? 6 : 40 }),
            ].filter(Boolean),
          },
        },
      ],
    },
  };

  const svg = await satori(tree as never, { width: W, height: H, fonts });
  return Buffer.from(new Resvg(svg, { fitTo: { mode: 'width', value: W } }).render().asPng());
}
