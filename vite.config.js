import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';

/**
 * After Vite builds dist/, inject the exact hashed asset filenames
 * (JS, CSS, etc.) and a fresh cache version into dist/sw.js so the
 * app works offline immediately after its very first load.
 */
function injectSwPrecachePlugin() {
  return {
    name: 'inject-sw-precache',
    apply: 'build',
    closeBundle() {
      const distDir = path.resolve(process.cwd(), 'dist');
      const swPath = path.join(distDir, 'sw.js');
      if (!fs.existsSync(swPath)) return;

      const assetsDir = path.join(distDir, 'assets');
      const builtAssets = [];
      if (fs.existsSync(assetsDir)) {
        for (const entry of fs.readdirSync(assetsDir)) {
          if (/\.(js|css|json|svg|png|woff2?|ico)$/i.test(entry)) {
            builtAssets.push(`./assets/${entry}`);
          }
        }
      }

      const baseAssets = [
        './',
        './index.html',
        './manifest.json',
        './icon.svg',
        './pwa-192x192.png',
        './pwa-512x512.png',
        './pwa-maskable-512x512.png',
        './apple-touch-icon.png',
      ];
      const allAssets = Array.from(new Set([...baseAssets, ...builtAssets]));

      const versionTag = `typeracer-${Date.now().toString(36)}`;
      let swContent = fs.readFileSync(swPath, 'utf8');
      swContent = swContent.replace(
        /const CACHE_VERSION = '[^']*';/,
        `const CACHE_VERSION = '${versionTag}';`
      );
      swContent = swContent.replace(
        /const PRECACHE_ASSETS = \[[\s\S]*?\];/,
        `const PRECACHE_ASSETS = ${JSON.stringify(allAssets, null, 2)};`
      );
      fs.writeFileSync(swPath, swContent, 'utf8');
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [injectSwPrecachePlugin()],
  server: {
    host: '0.0.0.0',
    port: 3000,
    allowedHosts: true,
  },
  preview: {
    host: '0.0.0.0',
    port: 3000,
    allowedHosts: true,
  },
});
