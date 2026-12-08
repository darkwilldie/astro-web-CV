// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://astro-web-cv.vercel.app',
  output: 'static',
  build: { inlineStylesheets: 'never' },
  vite: { build: { assetsInlineLimit: 0 } },
});
