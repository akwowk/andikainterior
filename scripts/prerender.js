import { copyFile, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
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
      rollupOptions: {
        input: resolve('src/prerender.tsx'),
        output: { inlineDynamicImports: true },
      },
    },
  });
  const renderer = resolve(tempDir, 'prerender.js');
  const { renderDocument } = await import(pathToFileURL(renderer).href);
  const runtime = resolve(dist, 'server');
  await mkdir(runtime, { recursive: true });
  await copyFile(renderer, resolve(runtime, 'prerender.js'));

  for (const route of routes) {
    const file = resolve(dist, `.${route}index.html`);
    const template = await readFile(file, 'utf8');
    if (route === '/katalog/') {
      await writeFile(resolve(runtime, 'catalog.html'), template);
    }
    await writeFile(file, renderDocument(template, route));
    console.log(`Prerendered ${route}`);
  }
} finally {
  await rm(tempDir, { recursive: true, force: true });
}
