import { copyFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

/**
 * GitHub Pages has no SPA rewrite. Copying the built index to 404.html lets
 * GitHub Pages serve the app shell for a missing nested route; the app router
 * then resolves the path. Asset URLs in the copied HTML already contain the
 * configured Vite base.
 */
const dist = resolve('dist');
const index = resolve(dist, 'index.html');
const fallback = resolve(dist, '404.html');

if (!existsSync(index)) {
  console.error('GitHub Pages fallback: dist/index.html is missing. Run vite build first.');
  process.exit(1);
}

copyFileSync(index, fallback);
console.log('GitHub Pages fallback written: dist/404.html');
