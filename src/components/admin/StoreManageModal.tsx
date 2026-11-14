import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Building2,
  Check,
  Loader2,
  MapPin,
  Phone,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { createStore, deleteStore, type Store } from '@/lib/materials';

interface StoreManageModalProps {
  stores: Store[];
  onClose: () => void;
  onStoresChanged: () => void;
}

const inputClass =
  'w-full rounded-2xl border border-stone-200 bg-white px-4 py-2.5 text-sm text-forest-900 placeholder:text-stone-400 transition-colors focus:border-forest-600 focus:outline-none focus:ring-4 focus:ring-forest-100';

export default function StoreManageModal({
  stores,
  onClose,
  onStoresChanged,
}: StoreManageModalProps) {
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');

  const [adding, setAdding] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleAddStore(e: FormEvent) {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('Nama toko wajib diisi.');
      return;
    }

    setAdding(true);
    setError(null);
    setSuccess(null);

    try {
      await createStore({
        name: trimmedName,
        address: address.trim() || undefined,
        phone: phone.trim() || undefined,
      });
      setName('');
      setAddress('');
      setPhone('');
      setSuccess(`Toko "${trimmedName}" berhasil ditambahkan.`);
      onStoresChanged();
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menambahkan toko.');
    } finally {
      setAdding(false);
    }
  }

  async function handleDeleteStore(id: number, storeName: string) {
    if (!window.confirm(`Hapus toko "${storeName}" dari daftar? (Harga barang yang sudah tercatat dengan toko ini tidak akan hilang)`)) {
      return;
    }

    setDeletingId(id);
    setError(null);
    try {
      await deleteStore(id);
      onStoresChanged();
      setSuccess(`Toko "${storeName}" berhasil dihapus.`);
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menghapus toko.');
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-forest-950/60 backdrop-blur-sm animate-fadeIn"
      role="dialog"
      aria-modal="true"
      aria-label="Kelola Toko & Supplier"
    >
      <div className="w-full max-w-lg rounded-3xl bg-white shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-stone-200 px-6 py-5 sm:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-wood-100 text-wood-700">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-forest-900">Kelola Toko & Supplier</h2>
              <p className="text-xs text-stone-500">Daftar toko tempat membeli material & hardware</p>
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

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-6 py-5 sm:px-8 space-y-5">
          {error && (
            <div className="flex items-center gap-2 rounded-2xl bg-red-50 p-3 text-xs text-red-700 border border-red-200">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="flex items-center gap-2 rounded-2xl bg-emerald-50 p-3 text-xs text-emerald-700 border border-emerald-200">
              <Check className="h-4 w-4 shrink-0" />
              <span>{success}</span>
            </div>
          )}

          {/* Form Tambah Toko */}
          <form onSubmit={handleAddStore} className="rounded-2xl border border-stone-200 bg-stone-50/70 p-4 space-y-3">
            <p className="text-xs font-bold text-forest-900 uppercase tracking-wider">
              + Tambah Toko / Supplier Baru
            </p>
            <div>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nama Toko (contoh: Toko Besi Lancar Jaya)..."
                className={inputClass}
                disabled={adding}
                required
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="No Telepon / WA (opsional)"
                className={inputClass}
                disabled={adding}
              />
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Alamat / Lokasi (opsional)"
                className={inputClass}
                disabled={adding}
              />
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={adding || !name.trim()}
                className="inline-flex items-center gap-1.5 rounded-full bg-forest-700 px-4 py-2 text-xs font-semibold text-white shadow transition hover:bg-forest-800 disabled:opacity-50"
              >
                {adding ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
                <span>Simpan Toko</span>
              </button>
            </div>
          </form>

          {/* Daftar Toko */}
          <div>
            <p className="text-xs font-bold text-stone-400 uppercase tracking-wider mb-2">
              Toko Terdaftar ({stores.length})
            </p>
            {stores.length === 0 ? (
              <p className="text-xs text-stone-500 italic p-3 text-center border border-dashed rounded-xl">
                Belum ada toko yang tercatat.
              </p>
            ) : (
              <ul className="divide-y divide-stone-100 rounded-2xl border border-stone-200 bg-white overflow-hidden">
                {stores.map((store) => (
                  <li key={store.id} className="p-3.5 hover:bg-stone-50 flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-forest-900">{store.name}</p>
                      {store.address && (
                        <p className="text-xs text-stone-500 flex items-center gap-1 mt-0.5">
                          <MapPin className="h-3 w-3 shrink-0 text-stone-400" />
                          <span>{store.address}</span>
                        </p>
                      )}
                      {store.phone && (
                        <p className="text-xs text-stone-500 flex items-center gap-1 mt-0.5">
                          <Phone className="h-3 w-3 shrink-0 text-stone-400" />
                          <span>{store.phone}</span>
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteStore(store.id, store.name)}
                      disabled={deletingId === store.id}
                      title="Hapus toko"
                      className="rounded-lg p-1.5 text-stone-400 hover:bg-red-50 hover:text-red-600 transition disabled:opacity-50"
                    >
                      {deletingId === store.id ? (
                        <Loader2 className="h-4 w-4 animate-spin text-red-600" />
                      ) : (
                        <Trash2 className="h-4 w-4" />
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-stone-200 px-6 py-4 flex justify-end sm:px-8">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-stone-100 px-5 py-2 text-sm font-semibold text-forest-900 hover:bg-stone-200 transition"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}

