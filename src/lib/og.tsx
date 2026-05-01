// JSX is used as a node-tree input to satori. We don't run React here.
// satori accepts the object literal { type, props: { children, style } } shape directly.
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';

const FONTS_BASE = 'https://cdn.jsdelivr.net/fontsource/fonts/inter@latest/latin-{w}-normal.ttf';

let cached: { regular: ArrayBuffer; bold: ArrayBuffer } | null = null;

async function loadFonts() {
  if (cached) return cached;
  const [regular, bold] = await Promise.all([
    fetch(FONTS_BASE.replace('{w}', '400')).then((r) => r.arrayBuffer()),
    fetch(FONTS_BASE.replace('{w}', '700')).then((r) => r.arrayBuffer()),
  ]);
  cached = { regular, bold };
  return cached;
}

export interface OgInput {
  title: string;
  type: 'essay' | 'note';
  date: string; // already-formatted, e.g. "Apr 28, 2026"
  siteTitle: string;
}

export async function renderOg({ title, type, date, siteTitle }: OgInput): Promise<ArrayBuffer> {
  const fonts = await loadFonts();
  const svg = await satori(
    {
      type: 'div',
      props: {
        style: {
          width: '1200px',
          height: '630px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px 72px',
          background: '#ffffff',
          fontFamily: 'Inter',
          color: '#0f172a',
        },
        children: [
          {
            type: 'div',
            props: {
              style: {
                display: 'flex',
                alignItems: 'center',
                gap: 16,
                fontSize: 22,
                color: '#64748b',
                fontWeight: 500,
              },
              children: [
                {
                  type: 'div',
                  props: {
                    style: {
                      padding: '4px 14px',
                      borderRadius: 4,
                      fontSize: 18,
                      fontWeight: 700,
                      letterSpacing: 1.5,
                      textTransform: 'uppercase',
                      background: type === 'essay' ? '#dbeafe' : '#f1f5f9',
                      color: type === 'essay' ? '#2563eb' : '#64748b',
                    },
                    children: type === 'essay' ? 'Essay' : 'Note',
                  },
                },
                { type: 'div', props: { children: '·' } },
                { type: 'div', props: { children: date } },
              ],
            },
          },
          {
            type: 'div',
            props: {
              style: {
                fontSize: 72,
                fontWeight: 700,
                lineHeight: 1.1,
                letterSpacing: -1.5,
                maxWidth: 1056,
              },
              children: title,
            },
          },
          {
            type: 'div',
            props: {
              style: {
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontSize: 24,
                color: '#64748b',
                fontWeight: 500,
              },
              children: [
                { type: 'div', props: { children: siteTitle } },
                { type: 'div', props: { style: { color: '#2563eb' }, children: 'fdatoo.dev' } },
              ],
            },
          },
        ],
      },
    },
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: 'Inter', data: fonts.regular, weight: 400, style: 'normal' },
        { name: 'Inter', data: fonts.bold, weight: 700, style: 'normal' },
      ],
    },
  );

  const resvg = new Resvg(svg, {
    fitTo: { mode: 'width', value: 1200 },
  });
  const pngData = resvg.render().asPng();
  // Return as ArrayBuffer for compatibility with the Web Fetch API (Response BodyInit)
  return pngData.buffer.slice(pngData.byteOffset, pngData.byteOffset + pngData.byteLength) as ArrayBuffer;
}
