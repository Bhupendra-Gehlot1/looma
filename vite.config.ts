import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  server: { port: 5173 },
  build: {
    rollupOptions: {
      // The page editor (Decap CMS) is a page of its own, shown in a frame by the app.
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        decap: fileURLToPath(new URL('./decap/index.html', import.meta.url)),
      },
    },
  },
  resolve: {
    alias: {
      // shadcn's own convention. Worth keeping exactly as upstream writes it:
      // components added later with `npx shadcn@latest add` import through `@/`
      // and then need no editing.
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
});
