import { createRoot, hydrateRoot } from 'react-dom/client';
import AppRoot from './AppRoot';
import './index.css';

const legacyRoute = window.location.hash.match(/^#\/(katalog|login|admin|customer)(?:\/.*)?$/);

if (['/', '/index.html'].includes(window.location.pathname) && legacyRoute) {
  window.location.replace(`/${legacyRoute[1]}/${window.location.search}`);
} else {
  const root = document.getElementById('root')!;
  const app = <AppRoot pathname={window.location.pathname} />;
  if (root.hasChildNodes()) {
    hydrateRoot(root, app);
  } else {
    createRoot(root).render(app);
  }
}
