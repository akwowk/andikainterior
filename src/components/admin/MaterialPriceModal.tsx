import { useState, type FormEvent } from 'react';
import {
  DollarSign,
  Loader2,
  Package,
  Plus,
  Store as StoreIcon,
  X,
} from 'lucide-react';
import {
  createMaterial,
  updateMaterial,
  type MaterialPrice,
  type Store,
} from '@/lib/materials';

interface MaterialPriceModalProps {
  material?: MaterialPrice | null; // null = create, object = edit
  stores: Store[];
  onClose: () => void;
  onSaved: (material: MaterialPrice) => void;
  onStoreAdded?: () => void;
}

const COMMON_UNITS = [
  'lembar',
  'pcs',
  'pasang',
  'batang',
  'roll',
  'meter',
  'kaleng',
  'kg',
  'set',
  'box',
];

const COMMON_CATEGORIES = [
  'HPL',
  'Kayu & Plywood',
  'Fitting & Hardware',
  'Edging PVC',
  'Lem & Finishing',
  'Kaca & Aluminium',
  'Aksesoris Kabinet',
  'Lainnya',
];

const inputClass =
  'w-full rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm text-forest-900 placeholder:text-stone-400 transition-colors focus:border-forest-600 focus:outline-none focus:ring-4 focus:ring-forest-100';

export default function MaterialPriceModal({
  material,
  stores,
  onClose,
  onSaved,
  onStoreAdded,
}: MaterialPriceModalProps) {
  const isEdit = Boolean(material);

  const [name, setName] = useState(material?.name || '');
  const [category, setCategory] = useState(material?.category || 'HPL');
  const [customCategory, setCustomCategory] = useState('');
  const [price, setPrice] = useState(material ? String(material.price) : '');
  const [unit, setUnit] = useState(material?.unit || 'lembar');
  const [customUnit, setCustomUnit] = useState('');
  const [storeName, setStoreName] = useState(material?.store_name || (stores[0]?.name || ''));
  const [isNewStore, setIsNewStore] = useState(false);
  const [newStoreName, setNewStoreName] = useState('');
  const [notes, setNotes] = useState(material?.notes || '');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('Nama barang / material wajib diisi.');
      return;
    }

    const numPrice = Number(price);
    if (isNaN(numPrice) || numPrice < 0 || price === '') {
      setError('Harga harus berupa angka valid.');
      return;
    }

    const finalStore = isNewStore ? newStoreName.trim() : storeName.trim();
    if (!finalStore) {
      setError('Nama toko / supplier wajib diisi atau dipilih.');
      return;
    }

    const finalCategory = category === 'custom' ? customCategory.trim() || 'Lainnya' : category;
    const finalUnit = unit === 'custom' ? customUnit.trim() || 'pcs' : unit;

    setSubmitting(true);
    setError(null);

    try {
      if (isEdit && material) {
        const updated = await updateMaterial(material.id, {
          name: trimmedName,
          category: finalCategory,
          price: numPrice,
          unit: finalUnit,
          store_name: finalStore,
          notes: notes.trim() || undefined,
        });
        if (isNewStore) onStoreAdded?.();
        onSaved(updated);
      } else {
        const created = await createMaterial({
          name: trimmedName,
          category: finalCategory,
          price: numPrice,
          unit: finalUnit,
          store_name: finalStore,
          notes: notes.trim() || undefined,
        });
        if (isNewStore) onStoreAdded?.();
        onSaved(created);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan data harga barang.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-forest-950/60 backdrop-blur-sm animate-fadeIn"
      role="dialog"
      aria-modal="true"
      aria-label={isEdit ? 'Edit Harga Barang' : 'Tambah Harga Barang'}
    >
      <div className="w-full max-w-lg rounded-3xl bg-white shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-stone-200 px-6 py-5 sm:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-wood-100 text-wood-700">
              <Package className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-forest-900">
                {isEdit ? 'Edit Harga Material / Barang' : 'Tambah Harga Material / Barang'}
              </h2>
              <p className="text-xs text-stone-500">
                {isEdit ? 'Perbarui data harga atau toko supplier' : 'Catat harga bahan & hardware dari supplier'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-stone-400 transition hover:bg-stone-100 hover:text-stone-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-5 sm:px-8 space-y-4">
          {error && (
            <div className="rounded-2xl bg-red-50 p-3 text-xs text-red-700 border border-red-200">
              {error}
            </div>
          )}

          {/* Nama Barang */}
          <div>
            <label className="block text-xs font-bold text-forest-900 uppercase tracking-wider mb-1.5">
              Nama Barang / Material <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: HPL Taco Solid White TH-001G, Rel Laci Tandem 45cm..."
              className={inputClass}
              disabled={submitting}
              required
            />
          </div>

          {/* Kategori */}
          <div>
            <label className="block text-xs font-bold text-forest-900 uppercase tracking-wider mb-1.5">
              Kategori Bahan
            </label>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className={inputClass}
                disabled={submitting}
              >
                {COMMON_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
                <option value="custom">+ Kategori Lainnya...</option>
              </select>

              {category === 'custom' && (
                <input
                  type="text"
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value)}
                  placeholder="Tulis kategori..."
                  className={inputClass}
                  disabled={submitting}
                  autoFocus
                />
              )}
            </div>
          </div>

          {/* Harga & Satuan */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-forest-900 uppercase tracking-wider mb-1.5">
                Harga (Rupiah) <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-stone-500">
                  Rp
                </span>
                <input
                  type="number"
                  min="0"
                  step="500"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="0"
                  className={`${inputClass} pl-10`}
                  disabled={submitting}
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-forest-900 uppercase tracking-wider mb-1.5">
                Satuan
              </label>
              <select
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className={inputClass}
                disabled={submitting}
              >
                {COMMON_UNITS.map((u) => (
                  <option key={u} value={u}>
                    Per {u}
                  </option>
                ))}
                <option value="custom">Satuan Lainnya...</option>
              </select>
              {unit === 'custom' && (
                <input
                  type="text"
                  value={customUnit}
                  onChange={(e) => setCustomUnit(e.target.value)}
                  placeholder="Contoh: rim, dus, botol..."
                  className={`${inputClass} mt-1.5`}
                  disabled={submitting}
                  autoFocus
                />
              )}
            </div>
          </div>

          {/* Toko / Supplier */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold text-forest-900 uppercase tracking-wider">
                Nama Toko / Supplier <span className="text-red-500">*</span>
              </label>
              <button
                type="button"
                onClick={() => {
                  setIsNewStore(!isNewStore);
                  setError(null);
                }}
                className="text-xs font-semibold text-wood-600 hover:text-wood-700 underline"
              >
                {isNewStore ? '← Pilih dari toko terdaftar' : '+ Tambah Toko Baru'}
              </button>
            </div>

            {isNewStore || stores.length === 0 ? (
              <div className="space-y-1.5">
                <div className="relative">
                  <StoreIcon className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
                  <input
                    type="text"
                    value={newStoreName}
                    onChange={(e) => setNewStoreName(e.target.value)}
                    placeholder="Ketik nama toko (contoh: Toko Kayu Makmur)..."
                    className={`${inputClass} pl-10`}
                    disabled={submitting}
                    autoFocus
                    required
                  />
                </div>
                <p className="text-[11px] text-stone-500">
                  Toko baru ini akan otomatis tersimpan dalam daftar toko.
                </p>
              </div>
            ) : (
              <div className="relative">
                <StoreIcon className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
                <select
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  className={`${inputClass} pl-10`}
                  disabled={submitting}
                  required
                >
                  {stores.map((s) => (
                    <option key={s.id} value={s.name}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* Catatan / Keterangan */}
          <div>
            <label className="block text-xs font-bold text-forest-900 uppercase tracking-wider mb-1.5">
              Catatan / Spesifikasi <span className="text-stone-400 font-normal">(Opsional)</span>
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Contoh: No kontak toko, tipe finishing, garansi, minimal order..."
              className={inputClass}
              disabled={submitting}
            />
          </div>

          {/* Footer Submit */}
          <div className="pt-3 border-t border-stone-200 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-full px-5 py-2.5 text-sm font-semibold text-stone-600 hover:bg-stone-100 disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-full bg-forest-700 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-forest-800 disabled:opacity-50"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : isEdit ? (
                <DollarSign className="h-4 w-4" />
              ) : (
                <Plus className="h-4 w-4" />
              )}
              <span>{submitting ? 'Menyimpan...' : isEdit ? 'Perbarui Harga' : 'Simpan Harga'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

