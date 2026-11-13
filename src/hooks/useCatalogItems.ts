import { useCallback, useEffect, useState } from 'react';
import { fetchCatalogItems, type CatalogItem } from '@/lib/catalog';

export type CatalogStatus = 'loading' | 'ready' | 'error';

export function useCatalogItems() {
  const [items, setItems] = useState<CatalogItem[]>([]);
  const [status, setStatus] = useState<CatalogStatus>('loading');

  const load = useCallback(async () => {
    setStatus('loading');
    try {
      setItems(await fetchCatalogItems());
      setStatus('ready');
    } catch {
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const addItem = useCallback((item: CatalogItem) => {
    setItems((current) => [item, ...current]);
  }, []);

  const updateItem = useCallback((updated: CatalogItem) => {
    setItems((current) => current.map((item) => (item.id === updated.id ? updated : item)));
  }, []);

  const removeItem = useCallback((id: string) => {
    setItems((current) => current.filter((item) => item.id !== id));
  }, []);

  return { items, status, reload: load, addItem, updateItem, removeItem };
}
