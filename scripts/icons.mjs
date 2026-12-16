// Generates the PWA / home-screen icons from app.config.json (run automatically by dev and build).
// To use your own logo instead, save a square PNG (at least 512x512) as frontend/icon.png.
import sharp from 'sharp';
import { existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, readConfig } from './lib.mjs';

const { theme } = readConfig();
const outDir = join(ROOT, 'frontend', 'public', 'icons');
const customIcon = join(ROOT, 'frontend', 'icon.png');
mkdirSync(outDir, { recursive: true });

// Same house glyph used in the app header; `glyph` is its size as a share of the icon
const svg = ({ rounded, glyph }) => {
  const size = 512;
  const g = size * glyph;
  const offset = (size - g) / 2;
  return `
    <svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="${theme.accent}"/>
          <stop offset="1" stop-color="${theme.accentAlt}"/>
        </linearGradient>
      </defs>
      <rect width="${size}" height="${size}" rx="${rounded ? size * 0.22 : 0}" fill="url(#bg)"/>
      <svg x="${offset}" y="${offset}" width="${g}" height="${g}" viewBox="0 0 24 24" fill="none"
           stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
        <path d="M3 10.5 12 3l9 7.5"/>
        <path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5"/>
      </svg>
    </svg>`;
};

const source = (options) => (existsSync(customIcon) ? sharp(customIcon) : sharp(Buffer.from(svg(options))));

const icons = [
  ['icon-32.png', 32, { rounded: true, glyph: 0.6 }],
  ['icon-192.png', 192, { rounded: true, glyph: 0.6 }],
  ['icon-512.png', 512, { rounded: true, glyph: 0.6 }],
  ['icon-maskable-512.png', 512, { rounded: false, glyph: 0.46 }], // full-bleed: Android crops it to any shape
  ['apple-touch-icon.png', 180, { rounded: false, glyph: 0.56 }], // iOS rounds the corners itself
];

for (const [file, size, options] of icons) {
  await source(options).resize(size, size).png().toFile(join(outDir, file));
}

console.log(`✅ Generated ${icons.length} app icons${existsSync(customIcon) ? ' from frontend/icon.png' : ''}`);
