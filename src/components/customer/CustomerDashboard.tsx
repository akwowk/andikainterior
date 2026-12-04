import { useEffect, useState } from 'react';
import {
  Calendar,
  Clock,
  Layers,
  LogOut,
  MapPin,
  MessageCircle,
  Phone,
  Sparkles,
  X,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { fetchProjectsByCustomer, fetchProjectUpdates } from '@/lib/projects';
import { buildWhatsappUrl, siteConfig } from '@/lib/siteConfig';
import type { Project, ProjectUpdate } from '@/types/project';
import { formatImageUrl } from '@/lib/imageUrl';

const dateFormatter = new Intl.DateTimeFormat('id-ID', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

const shortDateFormatter = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

export default function CustomerDashboard() {
  const { user, logout } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [updates, setUpdates] = useState<ProjectUpdate[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingUpdates, setLoadingUpdates] = useState(false);
  const [previewPhoto, setPreviewPhoto] = useState<string | null>(null);

  // Load customer projects (query by customer ID and customer Email)
  useEffect(() => {
    async function load() {
      if (!user) return;
      setLoading(true);
      try {
        const list = await fetchProjectsByCustomer(String(user.id), user.email);
        setProjects(list);
        if (list.length > 0) {
          setSelectedProjectId((prev) => (prev && list.some((p) => p.id === prev) ? prev : list[0].id));
        }
      } catch (err) {
        console.warn('Error loading customer projects:', err);
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, [user]);

  // Load updates for selected project
  useEffect(() => {
    async function loadUpdates() {
      if (!selectedProjectId) {
        setUpdates([]);
        return;
      }
      setLoadingUpdates(true);
      try {
        const list = await fetchProjectUpdates(selectedProjectId);
        setUpdates(list);
      } catch (err) {
        console.warn('Error loading project updates:', err);
      } finally {
        setLoadingUpdates(false);
      }
    }
    void loadUpdates();
  }, [selectedProjectId]);

  if (!user) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-stone-50 px-4 py-28 sm:px-6 lg:px-8">
        <div className="max-w-md rounded-3xl bg-white p-8 text-center shadow-xl border border-stone-200">
          <h2 className="text-xl font-bold text-forest-900">Silakan Masuk Terlebih Dahulu</h2>
          <p className="mt-2 text-sm text-stone-600">
            Masuk ke akun Anda untuk melihat progress pengerjaan furnitur.
          </p>
          <a
            href="/login/"
            className="mt-6 inline-flex rounded-full bg-forest-700 px-6 py-3 text-sm font-semibold text-white hover:bg-forest-800"
          >
            Masuk ke Portal
          </a>
        </div>
      </main>
    );
  }

  const activeProject = projects.find((p) => p.id === selectedProjectId) || projects[0];
  const isDone = activeProject?.status === 'Selesai' || activeProject?.progress_percentage === 100;

  return (
    <main className="min-h-screen bg-stone-50 pb-24 pt-28 md:pb-32 md:pt-36">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Customer Welcome Header */}
        <div className="flex flex-col gap-5 rounded-3xl bg-forest-900 p-6 text-white shadow-xl md:flex-row md:items-center md:justify-between md:p-8">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-forest-800 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-forest-200">
                Portal Pelanggan
              </span>
              <span className="text-xs text-forest-300">| {siteConfig.name}</span>
            </div>
            <h1 className="mt-2 text-2xl font-bold md:text-3xl">
              Halo, {user.full_name} 👋
            </h1>
            <p className="mt-1 text-sm text-forest-200">
              Pantau pengerjaan furnitur impian Anda secara langsung, transparan, dan terperinci setiap hari.
            </p>

            {/* User Meta */}
            <div className="mt-3 flex flex-wrap gap-4 text-xs text-forest-300">
              {user.email && (
                <span className="flex items-center gap-1 font-mono text-forest-200">
                  {user.email}
                </span>
              )}
              {user.phone && (
                <span className="flex items-center gap-1">
                  <Phone className="h-3 w-3" /> {user.phone}
                </span>
              )}
              {user.address && (
                <span className="flex items-center gap-1">
                  <MapPin className="h-3 w-3" /> {user.address}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => logout()}
              className="inline-flex items-center gap-1.5 rounded-full border border-forest-700 bg-forest-800/80 px-4 py-2.5 text-xs font-semibold text-white hover:bg-forest-800"
            >
              <LogOut className="h-3.5 w-3.5" /> Keluar
            </button>
          </div>
        </div>

        {/* Project Selector & Cards (Highlights ALL projects of this customer) */}
        {projects.length > 0 && (
          <div className="mt-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-forest-900 flex items-center gap-2">
                <Layers className="h-5 w-5 text-forest-700" /> Proyek Anda ({projects.length} Proyek)
              </h2>
              {projects.length > 1 && (
                <span className="text-xs text-stone-500">Klik proyek untuk melihat detail dan progress harian</span>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {projects.map((p) => {
                const isSelected = p.id === activeProject?.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedProjectId(p.id)}
                    className={`text-left rounded-3xl p-5 border-2 transition-all ${
                      isSelected
                        ? 'border-wood-600 bg-white shadow-lg ring-4 ring-wood-100/50'
                        : 'border-stone-200 bg-white hover:border-stone-300 shadow-sm'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-forest-50 px-2.5 py-0.5 text-xs font-bold text-forest-800">
                        {p.category}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          p.status === 'Selesai'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {p.status}
                      </span>
                    </div>

                    <h3 className="mt-2.5 text-base font-bold text-forest-900 line-clamp-1">{p.title}</h3>

                    {/* Progress Bar */}
                    <div className="mt-3">
                      <div className="flex items-center justify-between text-xs font-semibold mb-1">
                        <span className="text-stone-500">Progress</span>
                        <span className="text-wood-600 font-bold">{p.progress_percentage}%</span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-stone-100">
                        <div
                          className="h-full rounded-full bg-wood-600 transition-all"
                          style={{ width: `${p.progress_percentage}%` }}
                        />
                      </div>
                    </div>

                    {isSelected && (
                      <p className="mt-3 text-[11px] font-bold text-wood-600 flex items-center gap-1">
                        ● Sedang Ditampilkan
                      </p>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Main Project Card */}
        {loading ? (
          <div className="mt-8 rounded-3xl border border-stone-200 bg-white p-12 text-center text-stone-400">
            Memuat informasi proyek Anda dari MariaDB...
          </div>
        ) : !activeProject ? (
          <div className="mt-8 rounded-3xl border border-dashed border-stone-300 bg-white p-12 text-center">
            <Layers className="mx-auto h-12 w-12 text-stone-400" />
            <h3 className="mt-4 text-lg font-bold text-forest-900">Belum Ada Proyek Aktif</h3>
            <p className="mt-1 text-sm text-stone-600 max-w-md mx-auto">
              Tim {siteConfig.name} sedang mempersiapkan rincian proyek Anda. Rincian dan progress harian akan segera muncul di sini.
            </p>
            <a
              href={buildWhatsappUrl(`Halo ${siteConfig.name}, saya ${user.full_name}, ingin menanyakan status persiapan proyek saya.`)}
              target="_blank"
              rel="noreferrer"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-forest-700 px-6 py-3 text-xs font-semibold text-white hover:bg-forest-800"
            >
              <MessageCircle className="h-4 w-4" /> Hubungi Customer Care di WhatsApp
            </a>
          </div>
        ) : (
          <div className="mt-8 space-y-8">
            {/* Project Overview Card */}
            <div className="rounded-3xl border border-stone-200 bg-white p-6 sm:p-8 shadow-sm">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-forest-100 px-3.5 py-1 text-xs font-bold text-forest-800">
                      {activeProject.category}
                    </span>
                    <span
                      className={`rounded-full px-3.5 py-1 text-xs font-bold ${
                        isDone
                          ? 'bg-emerald-100 text-emerald-800'
                          : activeProject.status === 'Instalasi'
                          ? 'bg-blue-100 text-blue-800'
                          : activeProject.status === 'Finishing'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-stone-100 text-stone-700'
                      }`}
                    >
                      Status: {activeProject.status}
                    </span>
                  </div>
                  <h2 className="mt-3 text-2xl font-bold text-forest-900">{activeProject.title}</h2>
                </div>

                <div className="flex items-center gap-3">
                  <a
                    href={buildWhatsappUrl(`Halo ${siteConfig.name}, saya ${user.full_name}, ingin konsultasi mengenai proyek "${activeProject.title}".`)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-forest-700 px-5 py-2.5 text-xs font-semibold text-white shadow hover:bg-forest-800 transition"
                  >
                    <MessageCircle className="h-4 w-4" /> Tanya Tim via WhatsApp
                  </a>
                </div>
              </div>

              {/* Progress Bar Display */}
              <div className="mt-6 rounded-2xl bg-stone-50 p-5 border border-stone-100">
                <div className="flex items-center justify-between text-sm font-bold mb-2">
                  <span className="text-forest-900">Capaian Progres Keseluruhan</span>
                  <span className="text-wood-600 text-lg">{activeProject.progress_percentage}%</span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-stone-200">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${
                      isDone ? 'bg-emerald-600' : 'bg-wood-600'
                    }`}
                    style={{ width: `${activeProject.progress_percentage}%` }}
                  />
                </div>
              </div>

              {/* Details & Specifications */}
              <div className="mt-6 grid gap-4 border-t border-stone-100 pt-6 sm:grid-cols-2">
                {activeProject.start_date && (
                  <div className="flex items-center gap-2.5 text-xs text-stone-600">
                    <Calendar className="h-4 w-4 text-forest-700" />
                    <span>Mulai Pengerjaan: <strong>{shortDateFormatter.format(new Date(activeProject.start_date))}</strong></span>
                  </div>
                )}
                {activeProject.target_date && (
                  <div className="flex items-center gap-2.5 text-xs text-stone-600">
                    <Clock className="h-4 w-4 text-forest-700" />
                    <span>Estimasi Selesai: <strong>{shortDateFormatter.format(new Date(activeProject.target_date))}</strong></span>
                  </div>
                )}
                {activeProject.description && (
                  <div className="sm:col-span-2 rounded-2xl bg-stone-50/70 p-4 text-xs leading-relaxed text-stone-700 border border-stone-100">
                    <strong className="block text-forest-900 mb-1">Spesifikasi & Detail Furnitur:</strong>
                    {activeProject.description}
                  </div>
                )}
              </div>
            </div>

            {/* DAILY PROGRESS SECTION */}
            <div className="rounded-3xl border border-stone-200 bg-white p-6 sm:p-8 shadow-sm">
              <div className="flex items-center justify-between border-b border-stone-100 pb-5">
                <div>
                  <h3 className="text-lg font-bold text-forest-900 flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-wood-600" /> Riwayat Progress Harian
                  </h3>
                  <p className="text-xs text-stone-500 mt-0.5">
                    Catatan pengerjaan harian & foto dokumentasi langsung dari workshop
                  </p>
                </div>
                <span className="rounded-full bg-forest-50 px-3 py-1 text-xs font-bold text-forest-800">
                  {updates.length} Pembaruan
                </span>
              </div>

              {loadingUpdates ? (
                <div className="py-12 text-center text-stone-400 text-xs">
                  Memuat catatan progress harian...
                </div>
              ) : updates.length === 0 ? (
                <div className="py-12 text-center">
                  <Calendar className="mx-auto h-10 w-10 text-stone-300" />
                  <p className="mt-3 text-sm font-semibold text-forest-900">Belum ada dokumentasi harian</p>
                  <p className="mt-1 text-xs text-stone-500">
                    Dokumentasi foto dan catatan pengerjaan akan diupdate oleh mandor workshop kami.
                  </p>
                </div>
              ) : (
                <div className="relative mt-8 border-l-2 border-forest-100 pl-6 ml-2 space-y-8">
                  {updates.map((item, index) => (
                    <div key={item.id} className="relative">
                      {/* Timeline dot */}
                      <div
                        className={`absolute -left-[31px] top-1.5 flex h-4 w-4 items-center justify-center rounded-full ring-4 ring-white ${
                          index === 0 ? 'bg-wood-600' : 'bg-forest-600'
                        }`}
                      />

                      <div className="rounded-2xl border border-stone-200/80 bg-stone-50/50 p-5 shadow-sm transition hover:shadow-md">
                        {/* Header */}
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200/60 pb-3">
                          <div>
                            <span className="text-xs font-semibold text-wood-700 flex items-center gap-1.5">
                              <Calendar className="h-3.5 w-3.5" />
                              {dateFormatter.format(new Date(item.update_date))}
                            </span>
                            <h4 className="mt-1 text-base font-bold text-forest-900">
                              {item.stage_title}
                            </h4>
                          </div>
                          <span className="rounded-full bg-forest-100 px-3 py-1 text-xs font-bold text-forest-800">
                            {item.progress_percentage}% Selesai
                          </span>
                        </div>

                        {/* Description */}
                        <p className="mt-3.5 text-sm leading-relaxed text-stone-700 whitespace-pre-line">
                          {item.description}
                        </p>

                        {/* Photo Gallery Grid */}
                        {item.images && item.images.length > 0 && (
                          <div className="mt-4">
                            <p className="text-xs font-semibold text-forest-900 mb-2">
                              Dokumentasi Foto Hari Ini ({item.images.length} Foto):
                            </p>
                            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                              {item.images.map((imgUrl, i) => (
                                <button
                                  key={i}
                                  type="button"
                                  onClick={() => setPreviewPhoto(imgUrl)}
                                  className="group relative aspect-square overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition hover:scale-[1.02] hover:shadow-md"
                                >
                                  <img
                                    src={formatImageUrl(imgUrl)}
                                    alt={`Dokumentasi ${i + 1}`}
                                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                                  />
                                  <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 transition group-hover:opacity-100">
                                    <span className="rounded-full bg-white/90 px-3 py-1 text-[11px] font-bold text-forest-900 shadow">
                                      Perbesar
                                    </span>
                                  </div>
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                        {item.notes && (
                          <div className="mt-3.5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                            <strong>Catatan Tambahan:</strong> {item.notes}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Lightbox photo modal */}
      {previewPhoto && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          onClick={() => setPreviewPhoto(null)}
        >
          <div className="relative max-h-[90vh] max-w-4xl" onClick={(e) => e.stopPropagation()}>
            <img
              src={formatImageUrl(previewPhoto)}
              alt="Dokumentasi Fullsize"
              className="max-h-[85vh] w-auto rounded-3xl object-contain shadow-2xl"
            />
            <button
              type="button"
              onClick={() => setPreviewPhoto(null)}
              className="absolute -top-3 -right-3 flex h-10 w-10 items-center justify-center rounded-full bg-white text-forest-900 shadow-xl hover:bg-stone-100 transition"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
