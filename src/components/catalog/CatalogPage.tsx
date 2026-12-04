import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Loader2, MessageCircle } from 'lucide-react';
import CatalogGrid from '@/components/catalog/CatalogGrid';
import CatalogToolbar, { type CategoryFilter, type SortOrder } from '@/components/catalog/CatalogToolbar';
import { useAuth } from '@/context/AuthContext';
import { useCatalogItems } from '@/hooks/useCatalogItems';
import {
  deleteCatalogItem,
  fetchCategories,
  type CatalogItem,
  type CategoryItem,
} from '@/lib/catalog';
import { buildWhatsappUrl, siteConfig } from '@/lib/siteConfig';

const UploadModal = lazy(() => import('@/components/catalog/UploadModal'));

const EditModal = lazy(() => import('@/components/catalog/EditModal'));

const CategoryManageModal = lazy(() => import('@/components/catalog/CategoryManageModal'));

const ImageZoomModal = lazy(() => import('@/components/catalog/ImageZoomModal'));

function matchesQuery(item: CatalogItem, query: string) {
  if (!query) return true;
  const haystack = `${item.title} ${item.category} ${item.description ?? ''}`.toLowerCase();
  return haystack.includes(query);
}

export default function CatalogPage({ initialItems }: { initialItems?: CatalogItem[] }) {
  const { isAdmin } = useAuth();
  const { items, status, reload, addItems, updateItem, removeItem } = useCatalogItems(initialItems);

  // Dynamic Categories state
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [categoryManageOpen, setCategoryManageOpen] = useState(false);

  // Lightbox Zoom state
  const [zoomItem, setZoomItem] = useState<CatalogItem | null>(null);

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CategoryFilter>('Semua');
  const [sort, setSort] = useState<SortOrder>('newest');
  const [uploadOpen, setUploadOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<CatalogItem | null>(null);
  const [deletingItem, setDeletingItem] = useState<CatalogItem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  // Load categories on mount
  useEffect(() => {
    async function loadCats() {
      const data = await fetchCategories();
      setCategories(data);
    }
    void loadCats();
  }, []);

  const categoryNames = useMemo(() => categories.map((c) => c.name), [categories]);

  async function handleCategoriesChanged() {
    const data = await fetchCategories();
    setCategories(data);
    // Reload items in case categories were renamed or reassigned
    void reload();
  }

  const visibleItems = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const filtered = items.filter(
      (item) =>
        (category === 'Semua' || item.category === category) && matchesQuery(item, normalizedQuery)
    );
    if (sort === 'oldest') {
      return [...filtered].reverse();
    }
    return filtered;
  }, [items, query, category, sort]);

  function resetFilters() {
    setQuery('');
    setCategory('Semua');
  }

  async function handleDeleteConfirm() {
    if (!deletingItem) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await deleteCatalogItem(deletingItem.id);
      removeItem(deletingItem.id);
      setDeletingItem(null);
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : 'Gagal menghapus gambar. Silakan coba lagi.');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <main className="min-h-screen bg-stone-50 pb-20 sm:pb-24 pt-28 sm:pt-32 md:pb-32 md:pt-40 w-full max-w-full overflow-x-hidden">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-xs sm:text-sm font-semibold uppercase tracking-[0.18em] text-wood-600">Katalog</p>
            <h1 className="mt-3 sm:mt-4 text-2xl sm:text-3xl font-bold leading-tight text-forest-900 md:text-4xl md:leading-[1.25] lg:text-[2.75rem] lg:leading-[1.2] break-words">
              Katalog Kitchen Set &amp; Furnitur Custom
            </h1>
            <p className="mt-3 sm:mt-5 text-sm leading-[1.6] text-stone-600 sm:text-base md:text-lg">
              Bandingkan model kitchen set, desain lemari pakaian, dan contoh furnitur untuk ruang lain.
              Gunakan pencarian atau filter kategori untuk menemukan referensi yang sesuai dengan kebutuhan Anda.
            </p>
          </div>

          {isAdmin && (
            <div className="flex items-center gap-2 rounded-2xl border border-forest-200 bg-forest-50 px-4 py-2.5 text-xs font-semibold text-forest-800 self-start md:self-auto">
              <span className="h-2 w-2 rounded-full bg-forest-600 animate-pulse" />
              Mode Admin Aktif: Anda dapat menambah, mengedit, & menghapus gambar
            </div>
          )}
        </div>

        <CatalogToolbar
          query={query}
          onQueryChange={setQuery}
          category={category}
          onCategoryChange={setCategory}
          sort={sort}
          onSortChange={setSort}
          onUploadClick={() => setUploadOpen(true)}
          isAdmin={isAdmin}
          categories={categoryNames}
          onManageCategoriesClick={() => setCategoryManageOpen(true)}
        />

        <CatalogGrid
          status={status}
          items={visibleItems}
          totalCount={items.length}
          onRetry={reload}
          onResetFilters={resetFilters}
          onUploadClick={() => setUploadOpen(true)}
          isAdmin={isAdmin}
          onEditClick={(item) => setEditingItem(item)}
          onDeleteClick={(item) => setDeletingItem(item)}
          onZoomClick={(item) => setZoomItem(item)}
        />

        <div className="mt-16 sm:mt-20 flex flex-col items-start justify-between gap-6 rounded-3xl bg-forest-900 p-6 sm:p-8 text-white md:flex-row md:items-center md:p-10 w-full">
          <div>
            <h2 className="text-lg sm:text-xl font-bold">Konsultasikan Desain Furnitur Pilihan Anda</h2>
            <p className="mt-1.5 sm:mt-2 text-xs sm:text-sm text-forest-100/90">Siapkan ukuran ruang dan referensi desain, lalu lihat <a href="/contact/" className="underline underline-offset-4">cara menjadwalkan konsultasi dan survei</a>.</p>
          </div>
          <a
            href={buildWhatsappUrl(`Halo ${siteConfig.name}, saya tertarik dengan furnitur di katalog Anda.`)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-wood-600 px-6 py-3.5 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-wood-700 w-full sm:w-auto text-center"
          >
            <MessageCircle className="h-5 w-5" aria-hidden="true" />
            Bahas desain via WhatsApp
          </a>
        </div>
      </div>

      <Suspense fallback={null}>
        {/* Upload Modal (Only for Admin) */}
        {uploadOpen && isAdmin && (
          <UploadModal
            onClose={() => setUploadOpen(false)}
            onCreated={addItems}
            categories={categoryNames}
          />
        )}

        {/* Edit Modal (Only for Admin) */}
        {editingItem && isAdmin && (
          <EditModal
            item={editingItem}
            onClose={() => setEditingItem(null)}
            onUpdated={(updated) => updateItem(updated)}
            categories={categoryNames}
          />
        )}

        {/* Manage Categories Modal (Only for Admin) */}
        {categoryManageOpen && isAdmin && (
          <CategoryManageModal
            categories={categories}
            onClose={() => setCategoryManageOpen(false)}
            onCategoriesChanged={handleCategoriesChanged}
          />
        )}

        {/* Image Lightbox & Zoom Modal (Accessible to all users) */}
        {zoomItem && (
          <ImageZoomModal item={zoomItem} onClose={() => setZoomItem(null)} />
        )}
      </Suspense>

      {/* Delete Confirmation Modal */}
      {deletingItem && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center p-6 bg-forest-950/60 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-3xl bg-white p-7 shadow-2xl">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-100 text-red-600">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-forest-900">Hapus Gambar dari Katalog?</h3>
            <p className="mt-2 text-sm text-stone-600">
              Apakah Anda yakin ingin menghapus <strong className="text-forest-900">"{deletingItem.title}"</strong>?
              Tindakan ini tidak dapat dibatalkan.
            </p>

            {deleteError && (
              <p className="mt-3 rounded-xl bg-red-50 p-3 text-xs text-red-700">{deleteError}</p>
            )}

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeletingItem(null)}
                disabled={deleting}
                className="rounded-full px-5 py-2.5 text-sm font-semibold text-stone-600 hover:bg-stone-100 disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                disabled={deleting}
                className="inline-flex items-center gap-2 rounded-full bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
              >
                {deleting && <Loader2 className="h-4 w-4 animate-spin" />}
                {deleting ? 'Menghapus...' : 'Ya, Hapus'}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
