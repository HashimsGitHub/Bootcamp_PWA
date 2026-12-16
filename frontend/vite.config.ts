import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// Everything students customise (name, colours, background) lives in ../app.config.json
const configPath = fileURLToPath(new URL('../app.config.json', import.meta.url));
const iconsScript = fileURLToPath(new URL('../scripts/icons.mjs', import.meta.url));
const config = JSON.parse(readFileSync(configPath, 'utf-8'));
const { theme, background } = config;

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const mixWithWhite = (hex: string, amount: number) =>
  '#' +
  [1, 3, 5]
    .map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - amount) + 255 * amount).toString(16).padStart(2, '0'))
    .join('');

// Pick white or near-black text, whichever is more readable on the given colour
const textOn = (hex: string) => {
  const l = luminance(hex);
  return 1.05 / (l + 0.05) >= (l + 0.05) / 0.055 ? '#ffffff' : '#0b0f19';
};

const manifest = {
  name: config.name,
  short_name: config.shortName,
  description: config.tagline,
  start_url: '/',
  scope: '/',
  display: 'standalone',
  orientation: 'portrait',
  background_color: theme.lightBackground,
  theme_color: theme.accent,
  icons: [
    { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
};

const appConfigPlugin = (): Plugin => ({
  name: 'app-config',

  // Regenerate the app icons so they always match the colours in app.config.json
  buildStart() {
    execFileSync(process.execPath, [iconsScript], { stdio: 'inherit' });
  },

  transformIndexHtml: {
    order: 'pre',
    handler(html) {
      const replacements: Record<string, string> = {
        NAME: config.name,
        SHORT_NAME: config.shortName,
        TAGLINE: config.tagline,
        LIGHT_BG: theme.lightBackground,
        DARK_BG: theme.darkBackground,
      };
      const filled = html.replace(/\{\{(\w+)\}\}/g, (_, key) => replacements[key] ?? '');

      const css = `:root{
        --cfg-accent:${theme.accent};
        --cfg-accent-alt:${theme.accentAlt};
        --cfg-bg-light:${theme.lightBackground};
        --cfg-bg-dark:${theme.darkBackground};
        --cfg-on-accent-light:${textOn(theme.accent)};
        --cfg-on-accent-dark:${textOn(mixWithWhite(theme.accent, 0.4))};
        --cfg-bg-image:url('${background.image}');
        --cfg-focus-mobile:${background.focusMobile};
        --cfg-focus-desktop:${background.focusDesktop};
      }`;

      return {
        html: filled,
        tags: [{ tag: 'style', children: css.replace(/\n\s*/g, ''), injectTo: 'head-prepend' }],
      };
    },
  },

  // Serve the generated manifest in dev and emit it in production builds
  configureServer(server) {
    // Restart the dev server when app.config.json changes so edits show up immediately
    server.watcher.add(configPath);
    server.watcher.on('change', (file) => file === configPath && server.restart());

    server.middlewares.use('/manifest.webmanifest', (_req, res) => {
      res.setHeader('Content-Type', 'application/manifest+json');
      res.end(JSON.stringify(manifest));
    });
  },
  generateBundle() {
    this.emitFile({ type: 'asset', fileName: 'manifest.webmanifest', source: JSON.stringify(manifest, null, 2) });
  },
});

export default defineConfig({
  plugins: [react(), appConfigPlugin()],
  server: {
    port: 3000,
    proxy: { '/api': { target: 'http://localhost:8787', changeOrigin: true } },
  },
  build: {
    outDir: '../dist',
    emptyOutDir: true,
  },
});
