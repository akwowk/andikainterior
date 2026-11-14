import { useEffect, useMemo, useState } from 'react';
import {
  Building2,
  Clock,
  DollarSign,
  Edit,
  FolderOpen,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  Store as StoreIcon,
  Tag,
  Trash2,
} from 'lucide-react';
import {
  deleteMaterial,
  fetchMaterials,
  fetchStores,
  type MaterialPrice,
  type Store,
} from '@/lib/materials';
import MaterialPriceModal from '@/components/admin/MaterialPriceModal';
import StoreManageModal from '@/components/admin/StoreManageModal';

const currencyFormatter = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
});

const dateTimeFormatter = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

export default function MaterialPriceManager() {
  const [materials, setMaterials] = useState<MaterialPrice[]>([]);
  const [stores, setStores] = useState<Store[]>([]);
  const [loading, setLoading] = useState(true);

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStore, setSelectedStore] = useState<string>('Semua');
  const [selectedCategory, setSelectedCategory] = useState<string>('Semua');
  const [sortBy, setSortBy] = useState<'updated' | 'priceAsc' | 'priceDesc' | 'nameAsc'>('updated');

  // Modals
  const [showPriceModal, setShowPriceModal] = useState(false);
  const [editingMaterial, setEditingMaterial] = useState<MaterialPrice | null>(null);
  const [showStoreModal, setShowStoreModal] = useState(false);

  // Delete state
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  async function loadData() {
    setLoading(true);
    try {
      const [matList, storeList] = await Promise.all([fetchMaterials(), fetchStores()]);
      setMaterials(matList);
      setStores(storeList);
    } catch (err) {
      console.warn('Gagal memuat data material & toko:', err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadData();
  }, []);

  // Unique categories for filtering
  const categories = useMemo(() => {
    const set = new Set<string>();
    materials.forEach((m) => {
      if (m.category) set.add(m.category);
    });
    return Array.from(set).sort();
  }, [materials]);

  // Filtered & Sorted Materials
  const filteredMaterials = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    let list = materials.filter((item) => {
      const matchStore = selectedStore === 'Semua' || item.store_name === selectedStore;
      const matchCategory = selectedCategory === 'Semua' || item.category === selectedCategory;
      const matchSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.store_name.toLowerCase().includes(q) ||
        (item.category && item.category.toLowerCase().includes(q)) ||
        (item.notes && item.notes.toLowerCase().includes(q));

      return matchStore && matchCategory && matchSearch;
    });

    list = [...list].sort((a, b) => {
      if (sortBy === 'priceAsc') return a.price - b.price;
      if (sortBy === 'priceDesc') return b.price - a.price;
      if (sortBy === 'nameAsc') return a.name.localeCompare(b.name);
      // default: updated (most recent update first)
      return new Date(b.updated_at || b.created_at).getTime() - new Date(a.updated_at || a.created_at).getTime();
    });

    return list;
  }, [materials, searchQuery, selectedStore, selectedCategory, sortBy]);

  // Stats calculation
  const stats = useMemo(() => {
    const totalItems = materials.length;
    const totalStores = new Set(materials.map((m) => m.store_name)).size;
    const avgPrice = totalItems > 0 ? materials.reduce((acc, m) => acc + Number(m.price), 0) / totalItems : 0;
    return { totalItems, totalStores, avgPrice };
  }, [materials]);

  async function handleDelete(item: MaterialPrice) {
    if (!window.confirm(`Hapus catatan harga untuk "${item.name}" dari toko ${item.store_name}?`)) {
      return;
    }

    setDeletingId(item.id);
    try {
      await deleteMaterial(item.id);
      setMaterials((prev) => prev.filter((m) => m.id !== item.id));
      setFeedbackMsg({ type: 'success', text: `Harga "${item.name}" berhasil dihapus.` });
      setTimeout(() => setFeedbackMsg(null), 3000);
    } catch (err) {
      setFeedbackMsg({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal menghapus data harga.',
      });
      setTimeout(() => setFeedbackMsg(null), 4000);
    } finally {
      setDeletingId(null);
    }
  }

  function handleSaved(saved: MaterialPrice) {
    setMaterials((prev) => {
      const exists = prev.some((m) => m.id === saved.id);
      if (exists) {
        return prev.map((m) => (m.id === saved.id ? saved : m));
      }
      return [saved, ...prev];
    });
    setShowPriceModal(false);
    setEditingMaterial(null);
    setFeedbackMsg({ type: 'success', text: 'Data harga barang berhasil disimpan.' });
    setTimeout(() => setFeedbackMsg(null), 3000);
  }

  return (
    <div className="space-y-6">
      {/* Action & Stats Banner */}
      <div className="flex flex-col gap-4 rounded-3xl border border-stone-200 bg-white p-6 shadow-sm md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-wood-100 text-wood-700">
              <DollarSign className="h-4 w-4" />
            </span>
            <h2 className="text-xl font-bold text-forest-900">Daftar Harga Material & Bahan</h2>
          </div>
          <p className="mt-1 text-xs text-stone-500">
            Pencatatan harga HPL, rel laci, engsel, multiplek, dan perlengkapan dari berbagai toko/supplier.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowStoreModal(true)}
            className="inline-flex items-center gap-2 rounded-full border border-stone-300 bg-white px-4 py-2.5 text-xs font-semibold text-forest-800 shadow-sm transition hover:bg-stone-50"
          >
            <Building2 className="h-4 w-4 text-wood-600" />
            <span>Kelola Toko ({stores.length})</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setEditingMaterial(null);
              setShowPriceModal(true);
            }}
            className="inline-flex items-center gap-2 rounded-full bg-forest-700 px-5 py-2.5 text-xs font-semibold text-white shadow transition hover:bg-forest-800 hover:-translate-y-0.5"
          >
            <Plus className="h-4 w-4" />
            <span>+ Tambah Harga Barang</span>
          </button>
        </div>
      </div>

      {/* Quick Stats Summary */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
          <span className="text-[11px] font-bold uppercase tracking-wider text-stone-400">Total Macam Barang</span>
          <p className="mt-1 text-2xl font-bold text-forest-900">{stats.totalItems}</p>
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
          <span className="text-[11px] font-bold uppercase tracking-wider text-stone-400">Toko / Supplier Aktif</span>
          <p className="mt-1 text-2xl font-bold text-wood-700">{stats.totalStores}</p>
        </div>

        <div className="col-span-2 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm sm:col-span-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-stone-400">Rata-rata Harga</span>
          <p className="mt-1 text-2xl font-bold text-emerald-700">{currencyFormatter.format(stats.avgPrice)}</p>
        </div>
      </div>

      {/* Feedback Message */}
      {feedbackMsg && (
        <div
          className={`rounded-2xl p-4 text-xs font-medium border animate-fadeIn flex items-center justify-between ${
            feedbackMsg.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : 'bg-red-50 text-red-800 border-red-200'
          }`}
        >
          <span>{feedbackMsg.text}</span>
          <button type="button" onClick={() => setFeedbackMsg(null)} className="underline text-stone-600">
            Tutup
          </button>
        </div>
      )}

      {/* Search, Filter & Sort Toolbar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm md:flex-row md:items-center md:justify-between">
        {/* Search input */}
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama barang, nama toko, kategori, catatan..."
            className="w-full rounded-full border border-stone-200 bg-stone-50 py-2.5 pl-10 pr-4 text-xs text-forest-900 placeholder:text-stone-400 focus:border-forest-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest-100"
          />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Toko Filter */}
          <label className="flex items-center gap-1.5 text-xs text-stone-600">
            <span className="font-semibold">Toko:</span>
            <select
              value={selectedStore}
              onChange={(e) => setSelectedStore(e.target.value)}
              className="rounded-full border border-stone-200 bg-white px-3 py-1.5 text-xs font-semibold text-forest-900 focus:outline-none focus:ring-2 focus:ring-forest-100"
            >
              <option value="Semua">Semua Toko</option>
              {stores.map((s) => (
                <option key={s.id} value={s.name}>
                  {s.name}
                </option>
              ))}
            </select>
          </label>

          {/* Kategori Filter */}
          {categories.length > 0 && (
            <label className="flex items-center gap-1.5 text-xs text-stone-600">
              <span className="font-semibold">Kategori:</span>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="rounded-full border border-stone-200 bg-white px-3 py-1.5 text-xs font-semibold text-forest-900 focus:outline-none focus:ring-2 focus:ring-forest-100"
              >
                <option value="Semua">Semua Kategori</option>
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>
          )}

          {/* Sort By */}
          <label className="flex items-center gap-1.5 text-xs text-stone-600">
            <span className="font-semibold">Urutkan:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="rounded-full border border-stone-200 bg-white px-3 py-1.5 text-xs font-semibold text-forest-900 focus:outline-none focus:ring-2 focus:ring-forest-100"
            >
              <option value="updated">Terakhir Diupdate</option>
              <option value="priceAsc">Harga Termurah</option>
              <option value="priceDesc">Harga Termahal</option>
              <option value="nameAsc">Nama A-Z</option>
            </select>
          </label>

          <button
            type="button"
            onClick={loadData}
            title="Muat Ulang"
            className="rounded-full p-2 text-stone-400 hover:bg-stone-100 hover:text-stone-700 transition"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Material Price Items List / Table */}
      {loading ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-stone-200 bg-white py-16 text-center shadow-sm">
          <Loader2 className="h-8 w-8 animate-spin text-forest-700" />
          <p className="mt-3 text-xs text-stone-500">Memuat data harga material & bahan...</p>
        </div>
      ) : filteredMaterials.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-stone-300 bg-white py-16 text-center">
          <FolderOpen className="h-10 w-10 text-stone-400" />
          <h3 className="mt-4 text-base font-bold text-forest-900">
            {searchQuery || selectedStore !== 'Semua' || selectedCategory !== 'Semua'
              ? 'Tidak ada barang yang cocok dengan filter'
              : 'Belum ada harga barang yang tercatat'}
          </h3>
          <p className="mt-1 text-xs text-stone-500 max-w-sm">
            {searchQuery || selectedStore !== 'Semua'
              ? 'Coba gunakan kata kunci lain atau reset pilihan toko.'
              : 'Catat harga HPL, rel laci, engsel, atau kayu dari toko supplier langganan Anda.'}
          </p>
          <button
            type="button"
            onClick={() => {
              if (searchQuery || selectedStore !== 'Semua') {
                setSearchQuery('');
                setSelectedStore('Semua');
                setSelectedCategory('Semua');
              } else {
                setShowPriceModal(true);
              }
            }}
            className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-forest-700 px-4 py-2 text-xs font-semibold text-white hover:bg-forest-800"
          >
            {searchQuery || selectedStore !== 'Semua' ? 'Reset Pencarian' : '+ Tambah Harga Pertama'}
          </button>
        </div>
      ) : (
        <div className="overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-stone-200 bg-stone-50/75 text-[11px] font-bold uppercase tracking-wider text-stone-500">
                  <th className="py-3.5 pl-6 pr-4">Nama Barang & Kategori</th>
                  <th className="py-3.5 px-4">Toko / Supplier</th>
                  <th className="py-3.5 px-4">Harga Satuan</th>
                  <th className="py-3.5 px-4">Tanggal Update</th>
                  <th className="py-3.5 px-4">Catatan</th>
                  <th className="py-3.5 pl-4 pr-6 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-xs">
                {filteredMaterials.map((item) => (
                  <tr key={item.id} className="hover:bg-stone-50/70 transition">
                    {/* Nama Barang & Kategori */}
                    <td className="py-4 pl-6 pr-4">
                      <div className="flex flex-col gap-1">
                        <span className="text-sm font-bold text-forest-900">{item.name}</span>
                        {item.category && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-wood-700">
                            <Tag className="h-3 w-3" />
                            {item.category}
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Toko / Supplier */}
                    <td className="py-4 px-4">
                      <div className="inline-flex items-center gap-1.5 rounded-full bg-stone-100 px-3 py-1 font-semibold text-stone-700">
                        <StoreIcon className="h-3.5 w-3.5 text-stone-500 shrink-0" />
                        <span className="truncate max-w-[180px]">{item.store_name}</span>
                      </div>
                    </td>

                    {/* Harga Satuan */}
                    <td className="py-4 px-4 whitespace-nowrap">
                      <div className="flex flex-col">
                        <span className="text-sm font-bold text-emerald-700">
                          {currencyFormatter.format(item.price)}
                        </span>
                        <span className="text-[11px] text-stone-500">per {item.unit || 'pcs'}</span>
                      </div>
                    </td>

                    {/* Tanggal Update (Sesuai Permintaan User: "harus ada tanggal update ya") */}
                    <td className="py-4 px-4 whitespace-nowrap">
                      <div className="flex items-center gap-1.5 text-stone-600 font-medium">
                        <Clock className="h-3.5 w-3.5 text-stone-400 shrink-0" />
                        <span>{dateTimeFormatter.format(new Date(item.updated_at || item.created_at))}</span>
                      </div>
                    </td>

                    {/* Catatan */}
                    <td className="py-4 px-4">
                      {item.notes ? (
                        <p className="line-clamp-2 text-stone-600 max-w-xs">{item.notes}</p>
                      ) : (
                        <span className="text-stone-300 italic">-</span>
                      )}
                    </td>

                    {/* Aksi: Edit & Hapus */}
                    <td className="py-4 pl-4 pr-6 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingMaterial(item);
                            setShowPriceModal(true);
                          }}
                          title="Edit harga / toko"
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-stone-500 hover:bg-forest-50 hover:text-forest-900 transition"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(item)}
                          disabled={deletingId === item.id}
                          title="Hapus data harga"
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-stone-400 hover:bg-red-50 hover:text-red-600 transition disabled:opacity-50"
                        >
                          {deletingId === item.id ? (
                            <Loader2 className="h-4 w-4 animate-spin text-red-600" />
                          ) : (
                            <Trash2 className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Footer count indicator */}
          <div className="border-t border-stone-200 bg-stone-50 px-6 py-3 text-xs text-stone-500 flex items-center justify-between">
            <span>
              Menampilkan <strong>{filteredMaterials.length}</strong> dari <strong>{materials.length}</strong> harga barang
            </span>
            <span className="text-stone-400 text-[11px]">Khusus Akses Administrator Arkaya</span>
          </div>
        </div>
      )}

      {/* Add / Edit Material Price Modal */}
      {showPriceModal && (
        <MaterialPriceModal
          material={editingMaterial}
          stores={stores}
          onClose={() => {
            setShowPriceModal(false);
            setEditingMaterial(null);
          }}
          onSaved={handleSaved}
          onStoreAdded={loadData}
        />
      )}

      {/* Store Management Modal */}
      {showStoreModal && (
        <StoreManageModal
          stores={stores}
          onClose={() => setShowStoreModal(false)}
          onStoresChanged={loadData}
        />
      )}
    </div>
  );
}
