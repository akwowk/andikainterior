import { useEffect, useState, type FormEvent } from 'react';
import {
  Calendar,
  Camera,
  ImagePlus,
  Loader2,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import {
  createProjectUpdate,
  deleteProjectUpdate,
  fetchProjectUpdates,
  uploadProgressImage,
} from '@/lib/projects';
import type { Project, ProjectUpdate } from '@/types/project';
import { formatImageUrl } from '@/lib/imageUrl';

interface DailyProgressModalProps {
  project: Project;
  onClose: () => void;
  onProjectUpdated: (updatedProject: Project) => void;
}

const inputClass =
  'w-full rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm text-forest-900 placeholder:text-stone-400 transition-colors focus:border-forest-600 focus:outline-none focus:ring-4 focus:ring-forest-100';

const dateFormatter = new Intl.DateTimeFormat('id-ID', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

export default function DailyProgressModal({
  project,
  onClose,
  onProjectUpdated,
}: DailyProgressModalProps) {
  const [updates, setUpdates] = useState<ProjectUpdate[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);

  // Form states for new daily progress
  const [updateDate, setUpdateDate] = useState(new Date().toISOString().split('T')[0]);
  const [stageTitle, setStageTitle] = useState('');
  const [percentage, setPercentage] = useState(project.progress_percentage || 20);
  const [description, setDescription] = useState('');
  const [notes, setNotes] = useState('');
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [filePreviews, setFilePreviews] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Preview full photo
  const [previewPhoto, setPreviewPhoto] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const list = await fetchProjectUpdates(project.id);
        setUpdates(list);
      } catch (err) {
        console.warn('Failed to load updates:', err);
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, [project.id]);

  function handleFileSelect(files: FileList | null) {
    if (!files || files.length === 0) return;
    const newFiles = Array.from(files);
    setSelectedFiles((prev) => [...prev, ...newFiles]);

    const newPreviews = newFiles.map((f) => URL.createObjectURL(f));
    setFilePreviews((prev) => [...prev, ...newPreviews]);
  }

  function removeSelectedFile(index: number) {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
    setFilePreviews((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleAddUpdate(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!stageTitle.trim() || !description.trim()) {
      setError('Tahapan progress dan deskripsi update wajib diisi.');
      return;
    }

    setSubmitting(true);
    try {
      // 1. Upload images
      const uploadedUrls: string[] = [];
      for (const file of selectedFiles) {
        const url = await uploadProgressImage(file);
        uploadedUrls.push(url);
      }

      // 2. Create update
      const newUpdate = await createProjectUpdate({
        project_id: project.id,
        update_date: updateDate,
        stage_title: stageTitle.trim(),
        progress_percentage: Number(percentage),
        description: description.trim(),
        images: uploadedUrls,
        notes: notes.trim() || undefined,
      });

      setUpdates((prev) => [newUpdate, ...prev]);

      // Update parent project
      const updatedProject: Project = {
        ...project,
        progress_percentage: Number(percentage),
        status: Number(percentage) === 100 ? 'Selesai' : project.status,
      };
      onProjectUpdated(updatedProject);

      // Reset form
      setStageTitle('');
      setDescription('');
      setNotes('');
      setSelectedFiles([]);
      setFilePreviews([]);
      setShowAddForm(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan update progress harian.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteUpdate(updateId: string) {
    if (!window.confirm('Hapus entri progress ini?')) return;
    try {
      await deleteProjectUpdate(updateId, project.id);
      const remaining = updates.filter((u) => u.id !== updateId);
      setUpdates(remaining);
      if (remaining.length > 0) {
        onProjectUpdated({
          ...project,
          progress_percentage: remaining[0].progress_percentage,
        });
      }
    } catch {
      alert('Gagal menghapus progress.');
    }
  }

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-6 bg-forest-950/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
    >
      <div className="relative flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-stone-200 px-6 py-5">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-forest-100 px-3 py-1 text-xs font-bold text-forest-800">
                {project.category}
              </span>
              <span className="rounded-full bg-wood-100 px-3 py-1 text-xs font-semibold text-wood-800">
                {project.status}
              </span>
            </div>
            <h2 className="mt-2 text-xl font-bold text-forest-900">{project.title}</h2>
            <p className="text-xs text-stone-500">
              Pelanggan: <strong>{project.customer?.full_name || 'Pelanggan'}</strong> | Progres Proyek:{' '}
              <strong className="text-wood-600">{project.progress_percentage}%</strong>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full text-stone-500 hover:bg-stone-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Top Action bar */}
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold uppercase tracking-wider text-stone-500">
              Riwayat Progress Harian ({updates.length})
            </h3>
            <button
              type="button"
              onClick={() => setShowAddForm(!showAddForm)}
              className="inline-flex items-center gap-2 rounded-full bg-forest-700 px-4 py-2 text-xs font-semibold text-white shadow hover:bg-forest-800 transition"
            >
              {showAddForm ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
              {showAddForm ? 'Tutup Form' : 'Tambah Update Hari Ini'}
            </button>
          </div>

          {/* Add Daily Update Form */}
          {showAddForm && (
            <form
              onSubmit={handleAddUpdate}
              className="rounded-3xl border border-forest-200 bg-forest-50/50 p-5 md:p-6 shadow-sm space-y-4"
            >
              <div className="flex items-center justify-between border-b border-forest-200/60 pb-3">
                <span className="flex items-center gap-2 text-sm font-bold text-forest-900">
                  <Camera className="h-4 w-4 text-forest-700" /> Form Update Progress Harian
                </span>
                <span className="text-xs text-stone-500">Update foto & deskripsi pengerjaan</span>
              </div>

              {error && (
                <p className="rounded-xl bg-red-100 p-3 text-xs font-medium text-red-700">{error}</p>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-forest-900">
                    Tanggal Pengerjaan <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={updateDate}
                    onChange={(e) => setUpdateDate(e.target.value)}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-forest-900">
                    Capaian Progres Total: <span className="text-wood-600 font-bold">{percentage}%</span>
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    step="5"
                    value={percentage}
                    onChange={(e) => setPercentage(Number(e.target.value))}
                    className="w-full accent-wood-600 mt-2"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-forest-900">
                    Judul Tahapan Hari Ini <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={stageTitle}
                    onChange={(e) => setStageTitle(e.target.value)}
                    placeholder="Contoh: Pemasangan Top Table Granit & Rel Laci Tandem"
                    className={inputClass}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-forest-900">
                    Deskripsi Detail Pengerjaan Hari Ini <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Jelaskan apa saja yang telah diselesaikan hari ini, penyesuaian di lokasi, kesiapan material, dll..."
                    className={`${inputClass} resize-none`}
                  />
                </div>

                {/* Upload Photos */}
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-semibold text-forest-900">
                    Foto Dokumentasi Pengerjaan
                  </label>
                  <div className="flex flex-wrap gap-3">
                    {filePreviews.map((preview, idx) => (
                      <div
                        key={idx}
                        className="group relative h-20 w-20 overflow-hidden rounded-2xl border border-stone-200 bg-stone-100"
                      >
                        <img src={preview} alt="Pratinjau" className="h-full w-full object-cover" />
                        <button
                          type="button"
                          onClick={() => removeSelectedFile(idx)}
                          className="absolute inset-0 flex items-center justify-center bg-black/50 text-white opacity-0 transition group-hover:opacity-100"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}

                    <label className="flex h-20 w-20 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-forest-300 bg-white hover:bg-forest-50 transition text-forest-700">
                      <ImagePlus className="h-5 w-5" />
                      <span className="text-[10px] font-semibold mt-1">Foto</span>
                      <input
                        type="file"
                        multiple
                        accept="image/*"
                        className="sr-only"
                        onChange={(e) => handleFileSelect(e.target.files)}
                      />
                    </label>
                  </div>
                  <p className="mt-1.5 text-[11px] text-stone-500">
                    Bisa memilih beberapa foto sekaligus dari workshop atau lokasi pemasangan.
                  </p>
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-forest-900">
                    Catatan Khusus / Kendala (Opsional)
                  </label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Contoh: Menunggu instalasi stop kontak dari pemilik rumah"
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  disabled={submitting}
                  className="rounded-full px-4 py-2 text-xs font-semibold text-stone-600 hover:bg-stone-200/60"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 rounded-full bg-forest-700 px-5 py-2 text-xs font-semibold text-white hover:bg-forest-800 disabled:opacity-60"
                >
                  {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  {submitting ? 'Menyimpan...' : 'Simpan Update Hari Ini'}
                </button>
              </div>
            </form>
          )}

          {/* List of Updates */}
          {loading ? (
            <div className="py-12 text-center text-stone-400">
              <Loader2 className="mx-auto h-6 w-6 animate-spin text-forest-600" />
              <p className="mt-2 text-xs">Memuat progress harian...</p>
            </div>
          ) : updates.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-stone-300 p-10 text-center">
              <Calendar className="mx-auto h-8 w-8 text-stone-400" />
              <p className="mt-2 text-sm font-semibold text-forest-900">Belum ada update progress harian</p>
              <p className="mt-1 text-xs text-stone-500">
                Klik tombol "Tambah Update Hari Ini" di atas untuk menambahkan dokumentasi pengerjaan.
              </p>
            </div>
          ) : (
            <div className="relative border-l-2 border-stone-200 pl-6 ml-3 space-y-8">
              {updates.map((item) => (
                <div key={item.id} className="relative">
                  {/* Timeline dot */}
                  <div className="absolute -left-[31px] top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-forest-600 ring-4 ring-white" />

                  <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm transition hover:shadow-md">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 pb-3">
                      <div>
                        <span className="text-xs font-semibold text-wood-700 flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" />
                          {dateFormatter.format(new Date(item.update_date))}
                        </span>
                        <h4 className="mt-1 text-base font-bold text-forest-900">{item.stage_title}</h4>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="rounded-full bg-forest-100 px-3 py-1 text-xs font-bold text-forest-800">
                          {item.progress_percentage}% Capaian
                        </span>
                        <button
                          type="button"
                          onClick={() => handleDeleteUpdate(item.id)}
                          title="Hapus entri progress ini"
                          className="flex h-7 w-7 items-center justify-center rounded-full text-stone-400 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <p className="mt-3 text-sm leading-relaxed text-stone-700 whitespace-pre-line">
                      {item.description}
                    </p>

                    {/* Photos */}
                    {item.images && item.images.length > 0 && (
                      <div className="mt-4">
                        <p className="text-xs font-semibold text-stone-500 mb-2">Foto Pengerjaan:</p>
                        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5">
                          {item.images.map((imgUrl, i) => (
                            <button
                              key={i}
                              type="button"
                              onClick={() => setPreviewPhoto(imgUrl)}
                              className="group relative aspect-square overflow-hidden rounded-xl border border-stone-200 bg-stone-100"
                            >
                              <img
                                src={formatImageUrl(imgUrl)}
                                alt={`Foto ${i + 1}`}
                                className="h-full w-full object-cover transition group-hover:scale-105"
                              />
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {item.notes && (
                      <div className="mt-3 rounded-xl bg-amber-50 p-2.5 text-xs text-amber-800 border border-amber-200">
                        <strong>Catatan:</strong> {item.notes}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-stone-200 px-6 py-4 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-stone-100 px-5 py-2.5 text-sm font-semibold text-forest-900 hover:bg-stone-200"
          >
            Tutup
          </button>
        </div>
      </div>

      {/* Lightbox photo preview */}
      {previewPhoto && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/80 p-4"
          onClick={() => setPreviewPhoto(null)}
        >
          <div className="relative max-h-[90vh] max-w-4xl" onClick={(e) => e.stopPropagation()}>
            <img
              src={formatImageUrl(previewPhoto)}
              alt="Dokumentasi Fullsize"
              className="max-h-[85vh] w-auto rounded-2xl object-contain shadow-2xl"
            />
            <button
              type="button"
              onClick={() => setPreviewPhoto(null)}
              className="absolute -top-3 -right-3 flex h-9 w-9 items-center justify-center rounded-full bg-white text-forest-900 shadow-lg hover:bg-stone-100"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
