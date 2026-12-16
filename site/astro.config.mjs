// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

// SITE_BASE is set by the Pages workflow ("/argos"); local builds serve from "/".
const base = process.env.SITE_BASE || '/';
const site = process.env.SITE_URL || 'https://marselotska.github.io';

export default defineConfig({
  site,
  base,
  output: 'static',
  integrations: [react()],
  build: { inlineStylesheets: 'auto' },
  vite: {
    build: {
      // three is lazy-loaded behind the WebGL check; R3F pulls in the whole namespace.
      chunkSizeWarningLimit: 800,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules/three/')) return 'three';
          },
        },
      },
    },
  },
});
