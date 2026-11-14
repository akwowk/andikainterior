import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Check,
  Edit2,
  FolderPlus,
  Loader2,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import {
  createCategory,
  deleteCategory,
  updateCategory,
  type CategoryItem,
} from '@/lib/catalog';

interface CategoryManageModalProps {
  categories: CategoryItem[];
  onClose: () => void;
  onCategoriesChanged: () => void;
}

export default function CategoryManageModal({
  categories,
  onClose,
  onCategoriesChanged,
}: CategoryManageModalProps) {
  const [newCategoryName, setNewCategoryName] = useState('');
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Editing state: categoryId -> string or null
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editName, setEditName] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  // Deleting state
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function handleAddCategory(e: FormEvent) {
    e.preventDefault();
    const trimmed = newCategoryName.trim();
    if (!trimmed) return;

    setAdding(true);
    setError(null);
    setSuccessMsg(null);

    try {
      await createCategory(trimmed);
      setNewCategoryName('');
      setSuccessMsg(`Kategori "${trimmed}" berhasil ditambahkan.`);
      onCategoriesChanged();
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menambahkan kategori.');
    } finally {
      setAdding(false);
    }
  }

  function startEdit(cat: CategoryItem) {
    setEditingId(cat.id);
    setEditName(cat.name);
    setError(null);
  }

  function cancelEdit() {
    setEditingId(null);
    setEditName('');
  }

  async function handleSaveEdit(id: number) {
    const trimmed = editName.trim();
    if (!trimmed) return;

    setSavingEdit(true);
    setError(null);

    try {
      await updateCategory(id, trimmed);
      setEditingId(null);
      setSuccessMsg('Kategori berhasil diperbarui.');
      onCategoriesChanged();
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memperbarui kategori.');
    } finally {
      setSavingEdit(false);
    }
  }

  async function handleDeleteCategory(id: number, name: string) {
    setDeleting(true);
    setError(null);

    try {
      await deleteCategory(id);
      setDeletingId(null);
      setSuccessMsg(`Kategori "${name}" berhasil dihapus.`);
      onCategoriesChanged();
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menghapus kategori.');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-forest-950/60 backdrop-blur-sm animate-fadeIn"
      role="dialog"
      aria-modal="true"
      aria-label="Kelola Kategori Katalog"
    >
      <div className="w-full max-w-lg rounded-3xl bg-white shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-stone-200 px-6 py-5 sm:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-forest-100 text-forest-700">
              <FolderPlus className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-forest-900">Kelola Kategori Katalog</h2>
              <p className="text-xs text-stone-500">Tambah, ubah nama, atau hapus kategori</p>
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
          {/* Notifications */}
          {error && (
            <div className="flex items-center gap-2 rounded-2xl bg-red-50 p-3 text-xs text-red-700 border border-red-200">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="flex items-center gap-2 rounded-2xl bg-emerald-50 p-3 text-xs text-emerald-700 border border-emerald-200">
              <Check className="h-4 w-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Form Add Category */}
          <form onSubmit={handleAddCategory} className="flex gap-2">
            <input
              type="text"
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              placeholder="Nama kategori baru (contoh: Backdrop TV)..."
              maxLength={100}
              disabled={adding}
              className="flex-1 rounded-2xl border border-stone-200 bg-white px-4 py-2.5 text-sm text-forest-900 placeholder:text-stone-400 focus:border-forest-600 focus:outline-none focus:ring-4 focus:ring-forest-100"
            />
            <button
              type="submit"
              disabled={adding || !newCategoryName.trim()}
              className="inline-flex items-center gap-1.5 rounded-2xl bg-forest-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-forest-800 disabled:opacity-50"
            >
              {adding ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              <span>Tambah</span>
            </button>
          </form>

          {/* Category List */}
          <div>
            <div className="flex items-center justify-between pb-2 text-xs font-bold text-stone-400 uppercase tracking-wider">
              <span>Daftar Kategori ({categories.length})</span>
            </div>

            <ul className="divide-y divide-stone-100 rounded-2xl border border-stone-200 bg-stone-50/50 overflow-hidden">
              {categories.map((cat) => (
                <li key={cat.id} className="p-3 bg-white hover:bg-stone-50 transition">
                  {editingId === cat.id ? (
                    /* Inline Edit Mode */
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        maxLength={100}
                        className="flex-1 rounded-xl border border-forest-500 bg-white px-3 py-1.5 text-sm text-forest-900 focus:outline-none focus:ring-2 focus:ring-forest-200"
                        autoFocus
                      />
                      <button
                        type="button"
                        onClick={() => handleSaveEdit(cat.id)}
                        disabled={savingEdit || !editName.trim()}
                        className="rounded-xl bg-forest-700 p-2 text-white hover:bg-forest-800 disabled:opacity-50"
                        title="Simpan"
                      >
                        {savingEdit ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                      </button>
                      <button
                        type="button"
                        onClick={cancelEdit}
                        disabled={savingEdit}
                        className="rounded-xl bg-stone-200 p-2 text-stone-700 hover:bg-stone-300"
                        title="Batal"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    /* Normal Display */
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="h-2 w-2 rounded-full bg-forest-600" />
                        <span className="text-sm font-semibold text-forest-900 truncate">{cat.name}</span>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => startEdit(cat)}
                          title="Ubah nama kategori"
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-stone-500 hover:bg-stone-100 hover:text-forest-900 transition"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingId(cat.id)}
                          title="Hapus kategori"
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-stone-400 hover:bg-red-50 hover:text-red-600 transition"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Inline Delete Confirmation */}
                  {deletingId === cat.id && (
                    <div className="mt-2.5 rounded-xl bg-red-50 p-3 text-xs text-red-800 border border-red-200">
                      <p className="font-semibold">Hapus kategori "{cat.name}"?</p>
                      <p className="mt-1 text-stone-600 text-[11px]">
                        Item katalog dengan kategori ini akan dipindahkan ke kategori "Lainnya".
                      </p>
                      <div className="mt-2.5 flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setDeletingId(null)}
                          disabled={deleting}
                          className="rounded-lg px-2.5 py-1 text-stone-600 hover:bg-stone-200"
                        >
                          Batal
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteCategory(cat.id, cat.name)}
                          disabled={deleting}
                          className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-3 py-1 font-semibold text-white hover:bg-red-700"
                        >
                          {deleting && <Loader2 className="h-3 w-3 animate-spin" />}
                          Hapus
                        </button>
                      </div>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-stone-200 px-6 py-4 flex justify-end sm:px-8">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-stone-100 px-5 py-2 text-sm font-semibold text-forest-900 hover:bg-stone-200 transition"
          >
            Selesai
          </button>
        </div>
      </div>
    </div>
  );
}

