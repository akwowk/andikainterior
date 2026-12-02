import { renderToString } from 'react-dom/server';
import AppRoot from './AppRoot';
import { CATALOG_PAGE_SIZE, type CatalogItem } from './lib/catalog';

export { CATALOG_PAGE_SIZE };

export function renderDocument(template: string, pathname: string, initialCatalog?: CatalogItem[]) {
  const root = /(<div id="root"[^>]*>)<\/div>/;
  if (!root.test(template)) throw new Error(`Missing prerender root for ${pathname}`);

  const markup = renderToString(<AppRoot pathname={pathname} initialCatalog={initialCatalog} />);
  // Prevent any product text from closing the non-executable JSON script.
  const data = initialCatalog
    ? `<script type="application/json" id="catalog-data">${JSON.stringify(initialCatalog).replace(/</g, '\\u003c')}</script>`
    : '';
  return template.replace(root, (_, openingTag) => `${openingTag}${markup}</div>${data}`);
}
