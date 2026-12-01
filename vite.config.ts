import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';
import { relative, sep } from 'node:path';
import { renderSeo } from './seo.config.js';

const projectRoot = fileURLToPath(new URL('.', import.meta.url));

// https://vitejs.dev/config/
export default defineConfig({
  appType: 'mpa',
  build: {
    rollupOptions: {
      input: [
        'index.html',
        'about/index.html',
        'contact/index.html',
        'katalog/index.html',
        'login/index.html',
        'admin/index.html',
        'customer/index.html',
      ].map((entry) => fileURLToPath(new URL(entry, import.meta.url))),
    },
  },
  plugins: [
    react(),
    {
      name: 'public-page-metadata',
      transformIndexHtml(html, { filename }) {
        if (!html.includes('<!-- route-seo -->')) return html;
        const route = '/' + relative(projectRoot, filename).split(sep).join('/').replace(/index\.html$/, '');
        return html.replace('<!-- route-seo -->', () => renderSeo(route));
      },
    },
  ],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
      '/uploads': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
});
