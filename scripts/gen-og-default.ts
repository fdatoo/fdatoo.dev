import { renderOg } from '../src/lib/og.tsx';
import { writeFileSync } from 'node:fs';

const buf = await renderOg({
  title: 'Fynn Datoo',
  type: 'note',
  date: 'Personal blog',
  siteTitle: 'fdatoo.dev',
});
writeFileSync('public/og-default.png', new Uint8Array(buf));
console.log('wrote public/og-default.png');
