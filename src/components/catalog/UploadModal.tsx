import { useEffect, useState, type FormEvent } from 'react';
import { ImagePlus, Loader2, X } from 'lucide-react';
import {
  DEFAULT_CATALOG_CATEGORIES,
  CATALOG_DESCRIPTION_MAX_LENGTH,
  CATALOG_TITLE_MAX_LENGTH,
  createCatalogItem,
  validateCatalogImage,
  type CatalogItem,
} from '@/lib/catalog';

interface UploadModalProps {
  onClose: () => void;
  onCreated: (items: CatalogItem[]) => void;
  categories?: string[];
}

const inputClass =
  'w-full rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm text-forest-900 placeholder:text-stone-400 transition-colors focus:border-forest-600 focus:outline-none focus:ring-4 focus:ring-forest-100';

export default function UploadModal({ onClose, onCreated, categories }: UploadModalProps) {
  const activeCategories =
    categories && categories.length > 0 ? categories : (DEFAULT_CATALOG_CATEGORIES as unknown as string[]);

  const [files, setFiles] = useState<File[]>([]);
  const [skipped, setSkipped] = useState(0);
  const [progress, setProgress] = useState<string | null>(null);
  const file = files[0];
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !submitting) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, submitting]);

  function handleFileChange(selection: FileList | null) {
    if (!selection?.length) return;
    const sorted = Array.from(selection).sort((a, b) =>
      (a.webkitRelativePath || a.name).localeCompare(b.webkitRelativePath || b.name, 'id', { numeric: true }),
    );
    const valid = sorted.filter((selected) => !validateCatalogImage(selected));
    setFiles(valid);
    setSkipped(sorted.length - valid.length);
    setProgress(null);
    setError(valid.length ? null : validateCatalogImage(sorted[0]));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting || !files.length || !title.trim() || !category) {
      setError('Pilih gambar dan kategori, lalu isi judul.');
      return;
    }

    setSubmitting(true);
    setError(null);
    const created: CatalogItem[] = [];

    try {
      for (const [index, selected] of files.entries()) {
        setProgress(`Mengunggah ${index + 1}/${files.length} · ${selected.name}`);
        const item = await createCatalogItem({ file: selected, title, category, description });
        created.push(item);
      }
      setProgress(`${created.length} gambar tersimpan di katalog.`);
    } catch (submitError) {
      const failedFile = files[created.length];
      const message = submitError instanceof Error ? submitError.message : 'Terjadi kesalahan saat mengunggah.';
      setError(`${failedFile.name}: ${message}`);
      setProgress(`${created.length} dari ${files.length} gambar tersimpan. Sisa gambar masih dipilih.`);
    } finally {
      if (created.length) onCreated(created);
      setFiles(files.slice(created.length));
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-labelledby="upload-title">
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
            <h2 id="upload-title" className="text-xl font-bold text-forest-900">
              Unggah Contoh Furnitur
            </h2>
            <p className="mt-1 text-sm text-stone-600">Setiap gambar akan tampil sebagai satu entri katalog.</p>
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
              <span className="mb-2 block text-sm font-semibold text-forest-900">Gambar</span>
              <span className="flex min-h-40 flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-stone-300 bg-stone-50 transition-colors group-hover:border-forest-400 group-hover:bg-forest-50">
                {previewUrl ? (
                  <img src={previewUrl} alt="Pratinjau gambar" className="max-h-64 w-full object-cover" />
                ) : (
                  <span className="flex flex-col items-center gap-2 px-6 py-8 text-center">
                    <ImagePlus className="h-8 w-8 text-forest-600" aria-hidden="true" />
                    <span className="text-sm font-semibold text-forest-900">Pilih gambar dari perangkat Anda</span>
                    <span className="text-xs text-stone-500">JPG, PNG, atau WebP, maksimal 10 MB per gambar</span>
                  </span>
                )}
              </span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                onChange={(event) => {
                  handleFileChange(event.target.files);
                  event.target.value = '';
                }}
                disabled={submitting}
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-forest-900">Atau pilih folder gambar</span>
              <input
                type="file"
                {...{ webkitdirectory: '' }}
                className="block w-full text-sm text-stone-600"
                onChange={(event) => {
                  handleFileChange(event.target.files);
                  event.target.value = '';
                }}
                disabled={submitting}
              />
              <span className="mt-2 block text-xs text-stone-500">
                {files.length} gambar siap diunggah{skipped ? `; ${skipped} file dilewati karena format atau ukuran` : ''}.
              </span>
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

            <div>
              <label htmlFor="upload-category" className="mb-2 block text-sm font-semibold text-forest-900">Kategori</label>
              <select
                id="upload-category"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className={inputClass}
                disabled={submitting}
              >
                <option value="" disabled>Pilih kategori</option>
                {activeCategories.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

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

            <p role="status" className="text-sm text-stone-600">{progress}</p>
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
              Tutup
            </button>
            <button
              type="submit"
              disabled={submitting || !files.length}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-forest-700 px-6 py-3 text-sm font-semibold text-white transition-all hover:bg-forest-800 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              {submitting ? 'Mengunggah...' : 'Simpan ke Katalog'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
