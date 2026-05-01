import sharp from 'sharp';
import { writeFileSync } from 'node:fs';

const src = 'src/assets/profile.png';

const circleMask = (size: number) =>
  Buffer.from(
    `<svg width="${size}" height="${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${size / 2}" fill="white"/></svg>`,
  );

async function render(size: number, outPath: string) {
  const buf = await sharp(src)
    .resize(size, size, { fit: 'cover' })
    .composite([{ input: circleMask(size), blend: 'dest-in' }])
    .png()
    .toBuffer();
  writeFileSync(outPath, buf);
  console.log(`wrote ${outPath} (${buf.length} bytes)`);
}

await render(32, 'public/favicon-32.png');
await render(180, 'public/apple-touch-icon.png');
