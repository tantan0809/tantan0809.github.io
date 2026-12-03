import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import tailwindcss from '@tailwindcss/vite';
import { fileURLToPath } from 'node:url';
import { normalizeBase } from './src/lib/paths.ts';
import { developmentPreview } from './src/dev/preview-integration.mjs';

const productionSite = process.env.PORTFOLIO_SITE;
if (process.env.PORTFOLIO_RELEASE === '1' && !productionSite) {
  throw new Error('PORTFOLIO_RELEASE=1 requires the confirmed public PORTFOLIO_SITE.');
}
if (productionSite) {
  const site = new URL(productionSite);
  if (site.protocol !== 'https:' || !site.hostname.includes('.') ||
      site.username || site.password || site.search || site.hash || site.pathname !== '/' ||
      /^(?:localhost|127\.|0\.0\.0\.0$)/i.test(site.hostname)) {
    throw new Error('PORTFOLIO_SITE must be the confirmed public HTTPS origin. Set the deployment path with PORTFOLIO_BASE.');
  }
}

export default defineConfig({
  output: 'static',
  devToolbar: { enabled: false },
  base: normalizeBase(process.env.PORTFOLIO_BASE ?? '/'),
  site: productionSite || undefined,
  integrations: [mdx(), developmentPreview()],
  vite: {
    plugins: [tailwindcss()],
    server: { fs: { strict: true, allow: [fileURLToPath(new URL('.', import.meta.url))] } },
  },
});
