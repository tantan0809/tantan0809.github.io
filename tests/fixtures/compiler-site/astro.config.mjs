import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
export default defineConfig({
  output: 'static',
  integrations: [mdx()],
  outDir: '../../../.test-output/compiler-dist',
  cacheDir: '../../../.test-output/compiler-cache',
});
