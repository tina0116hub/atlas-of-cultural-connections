import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * ATLAS OF CULTURAL CONNECTIONS — build configuration.
 *
 * The site is a fully static bundle: no server runtime, no API keys, no
 * environment-specific secrets. All content ships as JSON under `public/data`.
 *
 * GitHub Pages note:
 * - A project site is served at https://<user>.github.io/<repository>/.
 * - GitHub Actions provides GITHUB_REPOSITORY (owner/repository), so the base
 *   is derived at build time instead of hard-coding a username or repository.
 * - Local development and local production builds keep base `/`.
 * - A custom domain can override this with VITE_BASE_PATH=/.
 */
const runtimeEnv = (globalThis as unknown as { process?: { env?: Record<string, string | undefined> } }).process?.env ?? {};
const repositoryName = runtimeEnv.GITHUB_REPOSITORY?.split('/').filter(Boolean).pop();
const githubPagesBase =
  runtimeEnv.GITHUB_ACTIONS === 'true' && repositoryName ? `/${repositoryName}/` : '/';
const requestedBase = runtimeEnv.VITE_BASE_PATH || githubPagesBase;
const base = requestedBase.endsWith('/') ? requestedBase : `${requestedBase}/`;

export default defineConfig({
  plugins: [react()],
  base,
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
    target: 'es2022',
    // Cytoscape and Three.js are deliberately lazy-loaded. Three's standalone
    // Earth chunk is ~705 kB minified but never enters the initial page bundle.
    chunkSizeWarningLimit: 800,
  },
  server: {
    port: 5173,
    strictPort: false,
  },
});
