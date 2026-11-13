import { useEffect, useState } from 'react';

export type AppRoute = 'home' | 'catalog' | 'login' | 'admin' | 'customer';

export const CATALOG_HASH = '#/katalog';
export const LOGIN_HASH = '#/login';
export const ADMIN_HASH = '#/admin';
export const CUSTOMER_HASH = '#/customer';

function readRoute(): AppRoute {
  const hash = window.location.hash;
  if (hash === CATALOG_HASH) return 'catalog';
  if (hash === LOGIN_HASH) return 'login';
  if (hash === ADMIN_HASH || hash.startsWith('#/admin/')) return 'admin';
  if (hash === CUSTOMER_HASH || hash.startsWith('#/customer/')) return 'customer';
  return 'home';
}

export function useHashRoute(): AppRoute {
  const [route, setRoute] = useState<AppRoute>(readRoute);

  useEffect(() => {
    const onChange = () => setRoute(readRoute());
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);

  return route;
}

export function navigateTo(hash: string) {
  window.location.hash = hash;
}
