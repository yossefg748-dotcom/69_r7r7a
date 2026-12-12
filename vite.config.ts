import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  // relative asset paths, so the same build works at a domain root or under a subpath (github.io/69_r7r7a/)
  base: './',
  plugins: [react()],
  resolve: {
    alias: {
      // the site is written against Instinct's file runtime; src/instinct-files.tsx stands in locally
      '@instinct/files': fileURLToPath(new URL('./src/instinct-files.tsx', import.meta.url)),
    },
  },
  server: { port: 5173, open: false },
});
