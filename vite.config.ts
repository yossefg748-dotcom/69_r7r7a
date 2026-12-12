import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      // the site is written against Instinct's file runtime; src/instinct-files.tsx stands in locally
      '@instinct/files': fileURLToPath(new URL('./src/instinct-files.tsx', import.meta.url)),
    },
  },
  server: { port: 5173, open: false },
});
