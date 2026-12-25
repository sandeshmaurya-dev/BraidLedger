// Generates raster app icons from one SVG source:
//   public/icon-192.png, public/icon-512.png, public/apple-touch-icon.png
// Run with `npm run gen:icons` after changing the mark. Needs `sharp` (installed).
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'public');
mkdirSync(outDir, { recursive: true });

// Same three-strand braid as <BraidMark>, on the cobalt tile.
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="512" height="512">
  <rect width="64" height="64" fill="#2447e5"/>
  <rect x="4" y="4" width="56" height="56" rx="8" fill="none" stroke="#ffc72c" stroke-opacity="0.4" stroke-width="1"/>
  <g fill="none" stroke-width="4.6" stroke-linecap="round">
    <path d="M24 13 C36 21 16 29 28 37 C38 43 26 48 26 51" stroke="#ffffff"/>
    <path d="M40 13 C28 21 48 29 36 37 C26 43 38 48 38 51" stroke="#ffc72c"/>
    <path d="M32 13 C40 19 24 25 32 31 C40 37 24 43 32 49" stroke="#b8c7ff"/>
  </g>
</svg>`;

const targets = [
  { file: 'icon-192.png', size: 192 },
  { file: 'icon-512.png', size: 512 },
  { file: 'apple-touch-icon.png', size: 180 },
];

for (const { file, size } of targets) {
  const dest = path.join(outDir, file);
  await sharp(Buffer.from(svg)).resize(size, size).png({ compressionLevel: 9 }).toFile(dest);
  console.log(`wrote public/${file} (${size}×${size})`);
}

// A small 32px PNG favicon as a fallback for clients that ignore SVG icons.
await sharp(Buffer.from(svg)).resize(32, 32).png({ compressionLevel: 9 }).toFile(path.join(outDir, 'favicon-32.png'));
console.log('wrote public/favicon-32.png (32×32)');
