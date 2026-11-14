import { useEffect, useState, type FormEvent } from 'react';
import { ImagePlus, Loader2, X } from 'lucide-react';
import {
  DEFAULT_CATALOG_CATEGORIES,
  CATALOG_DESCRIPTION_MAX_LENGTH,
  CATALOG_TITLE_MAX_LENGTH,
  updateCatalogItem,
  validateCatalogImage,
  type CatalogCategory,
  type CatalogItem,
} from '@/lib/catalog';
import { formatImageUrl } from '@/lib/imageUrl';

interface EditModalProps {
  item: CatalogItem;
  onClose: () => void;
  onUpdated: (item: CatalogItem) => void;
  categories?: string[];
}

const inputClass =
  'w-full rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm text-forest-900 placeholder:text-stone-400 transition-colors focus:border-forest-600 focus:outline-none focus:ring-4 focus:ring-forest-100';

export default function EditModal({ item, onClose, onUpdated, categories }: EditModalProps) {
  const activeCategories =
    categories && categories.length > 0 ? categories : (DEFAULT_CATALOG_CATEGORIES as unknown as string[]);

  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>(formatImageUrl(item.imageUrl));
  const [title, setTitle] = useState(item.title);
  const [category, setCategory] = useState<CatalogCategory>(item.category);
  const [description, setDescription] = useState(item.description || '');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!file) {
      setPreviewUrl(formatImageUrl(item.imageUrl));
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file, item.imageUrl]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !submitting) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, submitting]);

  function handleFileChange(selected: File | undefined) {
    if (!selected) return;
    const validationError = validateCatalogImage(selected);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError(null);
    setFile(selected);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setError('Judul gambar wajib diisi.');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const updated = await updateCatalogItem({
        id: item.id,
        title: trimmedTitle,
        category,
        description: description.trim(),
        file,
        currentImageUrl: item.imageUrl,
      });
      onUpdated(updated);
      onClose();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Gagal memperbarui gambar.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-catalog-title"
    >
      <button
        type="button"
        aria-label="Tutup"
        onClick={onClose}
        disabled={submitting}
        className="absolute inset-0 bg-forest-950/60 backdrop-blur-sm"
      />

      <div className="relative flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl">
        <div className="flex items-start justify-between gap-4 border-b border-stone-200 px-6 py-5 sm:px-8">
          <div>
            <h2 id="edit-catalog-title" className="text-xl font-bold text-forest-900">
              Edit Furnitur di Katalog
            </h2>
            <p className="mt-1 text-sm text-stone-600">Perbarui informasi atau ganti foto furnitur.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Tutup form"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-forest-900 transition-colors hover:bg-stone-100 disabled:opacity-50"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-y-auto">
          <div className="grid gap-6 px-6 py-6 sm:px-8">
            <label className="group block cursor-pointer">
              <span className="mb-2 block text-sm font-semibold text-forest-900">
                Foto Furnitur <span className="text-xs font-normal text-stone-500">(Klik untuk ganti)</span>
              </span>
              <div className="relative flex min-h-48 flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-stone-300 bg-stone-50 transition-colors group-hover:border-forest-400 group-hover:bg-forest-50">
                <img src={previewUrl} alt="Pratinjau gambar" className="max-h-64 w-full object-cover" />
                <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition-opacity group-hover:opacity-100">
                  <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-bold text-forest-900 shadow">
                    <ImagePlus className="h-4 w-4" /> Ganti Gambar
                  </span>
                </div>
              </div>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                onChange={(event) => handleFileChange(event.target.files?.[0])}
                disabled={submitting}
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-forest-900">Judul</span>
              <input
                type="text"
                value={title}
                maxLength={CATALOG_TITLE_MAX_LENGTH}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="Contoh: Kitchen set L-shape putih matte"
                className={inputClass}
                disabled={submitting}
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-forest-900">Kategori</span>
              <select
                value={category}
                onChange={(event) => setCategory(event.target.value as CatalogCategory)}
                className={inputClass}
                disabled={submitting}
              >
                {activeCategories.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-2 flex items-center justify-between text-sm font-semibold text-forest-900">
                Deskripsi <span className="text-xs font-normal text-stone-500">Opsional</span>
              </span>
              <textarea
                value={description}
                maxLength={CATALOG_DESCRIPTION_MAX_LENGTH}
                onChange={(event) => setDescription(event.target.value)}
                rows={3}
                placeholder="Bahan, ukuran, atau detail lain dari furnitur ini"
                className={`${inputClass} resize-none`}
                disabled={submitting}
              />
            </label>

            {error && (
              <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
                {error}
              </p>
            )}
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-stone-200 px-6 py-5 sm:flex-row sm:justify-end sm:px-8">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-full px-6 py-3 text-sm font-semibold text-forest-800 transition-colors hover:bg-stone-100 disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-forest-700 px-6 py-3 text-sm font-semibold text-white transition-all hover:bg-forest-800 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              {submitting ? 'Menyimpan...' : 'Simpan Perubahan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

