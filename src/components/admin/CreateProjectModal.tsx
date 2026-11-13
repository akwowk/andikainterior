import { useState, type FormEvent } from 'react';
import { FolderPlus, Loader2, X } from 'lucide-react';
import { createProject } from '@/lib/projects';
import { CATALOG_CATEGORIES } from '@/lib/catalog';
import { PROJECT_STATUSES, type NewProjectInput, type Project, type ProjectStatus } from '@/types/project';
import type { UserProfile } from '@/types/auth';

interface CreateProjectModalProps {
  customers: UserProfile[];
  preselectedCustomerId?: string;
  onClose: () => void;
  onCreated: (project: Project) => void;
}

const inputClass =
  'w-full rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm text-forest-900 placeholder:text-stone-400 transition-colors focus:border-forest-600 focus:outline-none focus:ring-4 focus:ring-forest-100';

export default function CreateProjectModal({
  customers,
  preselectedCustomerId,
  onClose,
  onCreated,
}: CreateProjectModalProps) {
  const [customerId, setCustomerId] = useState(preselectedCustomerId || (customers[0]?.id || ''));
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<string>(CATALOG_CATEGORIES[0]);
  const [status, setStatus] = useState<ProjectStatus>('Perencanaan');
  const [progressPercentage, setProgressPercentage] = useState(10);
  const [budget, setBudget] = useState('');
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [targetDate, setTargetDate] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!customerId) {
      setError('Pilih customer terlebih dahulu. Jika belum ada customer, tambahkan akun customer baru.');
      return;
    }
    if (!title.trim()) {
      setError('Nama proyek wajib diisi.');
      return;
    }

    setSubmitting(true);
    try {
      const input: NewProjectInput = {
        customer_id: customerId,
        title: title.trim(),
        category,
        status,
        progress_percentage: Number(progressPercentage) || 0,
        budget: budget ? parseFloat(budget.replace(/[^0-9]/g, '')) : null,
        start_date: startDate || undefined,
        target_date: targetDate || undefined,
        description: description.trim() || undefined,
      };

      const project = await createProject(input);
      onCreated(project);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal membuat proyek baru.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 sm:p-6 bg-forest-950/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
    >
      <div className="relative flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-stone-200 px-6 py-5">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest-100 text-forest-800">
              <FolderPlus className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-lg font-bold text-forest-900">Buat Proyek Baru</h2>
              <p className="text-xs text-stone-500">Tugaskan proyek furnitur ke customer tertentu</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full text-stone-500 hover:bg-stone-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-y-auto">
          <div className="grid gap-4 p-6 sm:grid-cols-2">
            {error && (
              <p className="sm:col-span-2 rounded-2xl bg-red-50 p-3 text-xs font-medium text-red-700">
                {error}
              </p>
            )}

            <div className="sm:col-span-2">
              <label htmlFor="customer-select" className="mb-1.5 block text-xs font-semibold text-forest-900">
                Pilih Customer <span className="text-red-500">*</span>
              </label>
              {customers.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-amber-300 bg-amber-50 p-4 text-xs text-amber-900">
                  Belum ada akun customer terdaftar. Silakan buat akun customer terlebih dahulu di tab "Akun Customer".
                </div>
              ) : (
                <select
                  id="customer-select"
                  value={customerId}
                  onChange={(e) => setCustomerId(e.target.value)}
                  required
                  className={inputClass}
                >
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.full_name} ({c.email}) {c.phone ? `- ${c.phone}` : ''}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="project-title" className="mb-1.5 block text-xs font-semibold text-forest-900">
                Nama Proyek <span className="text-red-500">*</span>
              </label>
              <input
                id="project-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Kitchen Set Minimalis Modern Apartemen Parahyangan"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="project-category" className="mb-1.5 block text-xs font-semibold text-forest-900">
                Kategori Furnitur
              </label>
              <select
                id="project-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className={inputClass}
              >
                {CATALOG_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="project-status" className="mb-1.5 block text-xs font-semibold text-forest-900">
                Status Pengerjaan
              </label>
              <select
                id="project-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as ProjectStatus)}
                className={inputClass}
              >
                {PROJECT_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="project-progress" className="mb-1.5 block text-xs font-semibold text-forest-900">
                Progres Awal: <span className="text-wood-600 font-bold">{progressPercentage}%</span>
              </label>
              <input
                id="project-progress"
                type="range"
                min="0"
                max="100"
                step="5"
                value={progressPercentage}
                onChange={(e) => setProgressPercentage(Number(e.target.value))}
                className="w-full accent-wood-600"
              />
            </div>

            <div>
              <label htmlFor="project-budget" className="mb-1.5 block text-xs font-semibold text-forest-900">
                Nilai Proyek / Budget (Rp)
              </label>
              <input
                id="project-budget"
                type="text"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                placeholder="Contoh: 25.000.000"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="project-start-date" className="mb-1.5 block text-xs font-semibold text-forest-900">
                Tanggal Mulai
              </label>
              <input
                id="project-start-date"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="project-target-date" className="mb-1.5 block text-xs font-semibold text-forest-900">
                Estimasi Selesai (Target)
              </label>
              <input
                id="project-target-date"
                type="date"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                className={inputClass}
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="project-desc" className="mb-1.5 block text-xs font-semibold text-forest-900">
                Deskripsi & Spesifikasi Furnitur
              </label>
              <textarea
                id="project-desc"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Ukuran ruangan, material (Plywood 18mm, HPL Taco), fitting slow-motion, aksesoris rak piring, dll..."
                className={`${inputClass} resize-none`}
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-stone-200 px-6 py-4">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-full px-5 py-2.5 text-sm font-semibold text-stone-600 hover:bg-stone-100"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting || customers.length === 0}
              className="inline-flex items-center gap-2 rounded-full bg-forest-700 px-6 py-2.5 text-sm font-semibold text-white shadow hover:bg-forest-800 disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {submitting ? 'Membuat...' : 'Buat Proyek'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

