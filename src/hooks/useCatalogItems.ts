import { useCallback, useEffect, useRef, useState } from 'react';
import { CATALOG_PAGE_SIZE, fetchCatalogItems, type CatalogItem } from '@/lib/catalog';

export type CatalogStatus = 'loading' | 'ready' | 'error';

export function useCatalogItems(initialItems?: CatalogItem[]) {
  const [items, setItems] = useState<CatalogItem[]>(initialItems ?? []);
  const [status, setStatus] = useState<CatalogStatus>(initialItems ? 'ready' : 'loading');
  const activeRequest = useRef<AbortController | null>(null);

  const load = useCallback(async () => {
    activeRequest.current?.abort();
    const request = new AbortController();
    activeRequest.current = request;

    try {
      const updatedItems = await fetchCatalogItems(request.signal);
      if (request.signal.aborted) return;
      setItems(updatedItems);
      setStatus('ready');
    } catch {
      if (request.signal.aborted) return;
      // Keep the server-rendered items available during a failed background refresh.
      setStatus((current) => current === 'ready' ? 'ready' : 'error');
    }
  }, []);

  // Fewer than a full page means the server already sent the entire catalog.
  const needsInitialFetch = !initialItems || initialItems.length >= CATALOG_PAGE_SIZE;
  useEffect(() => {
    if (needsInitialFetch) void load();
    return () => activeRequest.current?.abort();
  }, [load, needsInitialFetch]);

  const addItems = useCallback((created: CatalogItem[]) => {
    const ids = new Set(created.map((item) => item.id));
    setItems((current) => [...created].reverse().concat(current.filter((entry) => !ids.has(entry.id))));
    void load();
  }, [load]);

  const updateItem = useCallback((updated: CatalogItem) => {
    setItems((current) => current.map((item) => (item.id === updated.id ? updated : item)));
    void load();
  }, [load]);

  const removeItem = useCallback((id: string) => {
    setItems((current) => current.filter((item) => item.id !== id));
    void load();
  }, [load]);

  return { items, status, reload: load, addItems, updateItem, removeItem };
}
