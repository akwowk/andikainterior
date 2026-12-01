import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'vite';
import { publicPages, siteOrigin } from '../seo.config.js';

const routes = Object.keys(publicPages);
const dist = resolve('dist');
const sitemap = await readFile(resolve(dist, 'sitemap.xml'), 'utf8');
const sitemapUrls = Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g), ([, url]) => url);
if (sitemapUrls.length !== routes.length || routes.some((route) => !sitemapUrls.includes(siteOrigin + route))) {
  throw new Error('Sitemap URLs must match the public canonical routes.');
}

const tempDir = await mkdtemp(resolve('node_modules', '.prerender-'));
try {
  await build({
    build: {
      ssr: 'src/prerender.tsx',
      outDir: tempDir,
      copyPublicDir: false,
      rollupOptions: { input: resolve('src/prerender.tsx') },
    },
  });
  const { renderPage } = await import(pathToFileURL(resolve(tempDir, 'prerender.js')).href);

  for (const route of routes) {
    const file = resolve(dist, `.${route}index.html`);
    const template = await readFile(file, 'utf8');
    const root = /(<div id="root"[^>]*>)<\/div>/;
    if (!root.test(template)) {
      throw new Error(`Missing prerender root for ${route}`);
    }
    const markup = renderPage(route);
    await writeFile(file, template.replace(root, (_, openingTag) => `${openingTag}${markup}</div>`));
    console.log(`Prerendered ${route}`);
  }
} finally {
  await rm(tempDir, { recursive: true, force: true });
}
