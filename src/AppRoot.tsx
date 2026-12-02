import { StrictMode } from 'react';
import App from './App';
import type { CatalogItem } from './lib/catalog';
import { AuthProvider } from './context/AuthContext';

export default function AppRoot({ pathname, initialCatalog }: { pathname: string; initialCatalog?: CatalogItem[] }) {
  return (
    <StrictMode>
      <AuthProvider>
        <App pathname={pathname} initialCatalog={initialCatalog} />
      </AuthProvider>
    </StrictMode>
  );
}
