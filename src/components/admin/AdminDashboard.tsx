import { useEffect, useMemo, useState } from 'react';
import { siteConfig } from '@/lib/siteConfig';
import {
  Calendar,
  CheckCircle2,
  Clock,
  DollarSign,
  Edit,
  FolderPlus,
  Layers,
  LogOut,
  MessageSquare,
  Plus,
  Search,
  Trash2,
  TrendingUp,
  UserPlus,
  Users,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { fetchAllCustomers } from '@/lib/auth';
import { deleteProject, fetchProjects } from '@/lib/projects';
import { PROJECT_STATUSES, type Project, type ProjectStatus } from '@/types/project';
import type { UserProfile } from '@/types/auth';
import CreateCustomerModal from '@/components/admin/CreateCustomerModal';
import CreateProjectModal from '@/components/admin/CreateProjectModal';
import DailyProgressModal from '@/components/admin/DailyProgressModal';
import EditProjectModal from '@/components/admin/EditProjectModal';
import MaterialPriceManager from '@/components/admin/MaterialPriceManager';

const currencyFormatter = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
});

const dateFormatter = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

export default function AdminDashboard() {
  const { user, isAdmin, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<'proyek' | 'customer' | 'harga'>('proyek');

  const [projects, setProjects] = useState<Project[]>([]);
  const [customers, setCustomers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'Semua' | ProjectStatus>('Semua');

  // Modals
  const [showCreateCustomer, setShowCreateCustomer] = useState(false);
  const [showCreateProject, setShowCreateProject] = useState(false);
  const [preselectedCustId, setPreselectedCustId] = useState<string | undefined>(undefined);
  const [activeProgressProject, setActiveProgressProject] = useState<Project | null>(null);
  const [editingProject, setEditingProject] = useState<Project | null>(null);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const [projList, custList] = await Promise.all([fetchProjects(), fetchAllCustomers()]);
        setProjects(projList);
        setCustomers(custList);
      } catch (err) {
        console.warn('Error loading admin data:', err);
      } finally {
        setLoading(false);
      }
    }
    void loadData();
  }, []);

  const stats = useMemo(() => {
    const total = projects.length;
    const completed = projects.filter((p) => p.status === 'Selesai' || p.progress_percentage === 100).length;
    const active = total - completed;
    return { total, completed, active, customerCount: customers.length };
  }, [projects, customers]);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return projects.filter((p) => {
      const matchSearch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.customer?.full_name || '').toLowerCase().includes(q);
      const matchStatus = statusFilter === 'Semua' || p.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [projects, searchQuery, statusFilter]);

  async function handleDeleteProject(id: string, title: string) {
    if (!window.confirm(`Hapus proyek "${title}" beserta seluruh riwayat progress hariannya?`)) {
      return;
    }
    try {
      await deleteProject(id);
      setProjects((prev) => prev.filter((p) => p.id !== id));
    } catch {
      alert('Gagal menghapus proyek.');
    }
  }

  function handleOpenCreateProjectForCustomer(customerId: string) {
    setPreselectedCustId(customerId);
    setShowCreateProject(true);
  }

  if (!isAdmin) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-stone-50 px-4 py-28 sm:px-6 lg:px-8">
        <div className="max-w-md rounded-3xl bg-white p-8 text-center shadow-xl border border-stone-200">
          <h2 className="text-xl font-bold text-forest-900">Akses Terbatas</h2>
          <p className="mt-2 text-sm text-stone-600">
            Halaman ini hanya dapat diakses oleh Administrator {siteConfig.name}.
          </p>
          <a
            href="/login/"
            className="mt-6 inline-flex rounded-full bg-forest-700 px-6 py-3 text-sm font-semibold text-white hover:bg-forest-800"
          >
            Masuk sebagai Admin
          </a>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-stone-50 pb-24 pt-28 md:pb-32 md:pt-36">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Header Bar */}
        <div className="flex flex-col gap-4 rounded-3xl bg-forest-900 p-6 text-white shadow-xl md:flex-row md:items-center md:justify-between md:p-8">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-forest-800 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-forest-200">
                Dashboard Admin
              </span>
              <span className="text-xs text-forest-300">| Masuk sebagai {user?.full_name || `Admin ${siteConfig.name}`}</span>
            </div>
            <h1 className="mt-2 text-2xl font-bold md:text-3xl">Manajemen Proyek & Pelanggan</h1>
            <p className="mt-1 text-sm text-forest-200">
              Kelola akun pelanggan, pantau status pengerjaan, dan update dokumentasi progress harian.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setShowCreateCustomer(true)}
              className="inline-flex items-center gap-2 rounded-full bg-wood-600 px-4 py-2.5 text-xs font-semibold text-white shadow transition hover:bg-wood-700"
            >
              <UserPlus className="h-4 w-4" />
              + Akun Customer
            </button>
            <button
              type="button"
              onClick={() => {
                setPreselectedCustId(undefined);
                setShowCreateProject(true);
              }}
              className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-xs font-semibold text-forest-900 shadow transition hover:bg-forest-50"
            >
              <FolderPlus className="h-4 w-4 text-forest-700" />
              + Proyek Baru
            </button>
            <button
              type="button"
              onClick={() => logout()}
              title="Keluar dari akun admin"
              className="inline-flex items-center gap-1.5 rounded-full border border-forest-700 bg-forest-800/80 px-3.5 py-2.5 text-xs font-semibold text-white hover:bg-forest-800"
            >
              <LogOut className="h-3.5 w-3.5" /> Keluar
            </button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-stone-500">Total Proyek</span>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest-50 text-forest-700">
                <Layers className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-3 text-2xl font-bold text-forest-900">{stats.total}</p>
          </div>

          <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-stone-500">Proyek Berjalan</span>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
                <Clock className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-3 text-2xl font-bold text-amber-700">{stats.active}</p>
          </div>

          <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-stone-500">Proyek Selesai</span>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                <CheckCircle2 className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-3 text-2xl font-bold text-emerald-700">{stats.completed}</p>
          </div>

          <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-stone-500">Pelanggan Terdaftar</span>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-wood-50 text-wood-700">
                <Users className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-3 text-2xl font-bold text-wood-800">{stats.customerCount}</p>
          </div>
        </div>

        {/* Tab Selection */}
        <div className="mt-8 flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-stone-200 gap-3">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('proyek')}
              className={`flex items-center gap-2 border-b-2 px-5 py-3 text-sm font-bold transition ${
                activeTab === 'proyek'
                  ? 'border-forest-700 text-forest-900'
                  : 'border-transparent text-stone-500 hover:text-stone-800'
              }`}
            >
              <Layers className="h-4 w-4" /> Proyek Pelanggan ({projects.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('customer')}
              className={`flex items-center gap-2 border-b-2 px-5 py-3 text-sm font-bold transition ${
                activeTab === 'customer'
                  ? 'border-forest-700 text-forest-900'
                  : 'border-transparent text-stone-500 hover:text-stone-800'
              }`}
            >
              <Users className="h-4 w-4" /> Kelola Akun Customer ({customers.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('harga')}
              className={`flex items-center gap-2 border-b-2 px-5 py-3 text-sm font-bold transition ${
                activeTab === 'harga'
                  ? 'border-wood-600 text-wood-900'
                  : 'border-transparent text-stone-500 hover:text-stone-800'
              }`}
            >
              <DollarSign className="h-4 w-4 text-wood-600" /> Harga Material & Bahan
            </button>
          </div>

          <a
            href="/katalog/"
            className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-wood-600 hover:text-wood-700 pb-2 sm:pb-0"
          >
            Buka Katalog Furnitur →
          </a>
        </div>

        {/* TAB 1: PROYEK */}
        {activeTab === 'proyek' && (
          <div className="mt-6 space-y-6">
            {/* Toolbar search & status filters */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative flex-1 max-w-md">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari proyek, pelanggan, atau kategori..."
                  className="w-full rounded-full border border-stone-200 bg-white py-2.5 pl-10 pr-4 text-xs text-forest-900 placeholder:text-stone-400 focus:border-forest-600 focus:outline-none focus:ring-2 focus:ring-forest-100"
                />
              </div>

              <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
                <span className="text-xs font-semibold text-stone-500 shrink-0">Status:</span>
                {(['Semua', ...PROJECT_STATUSES] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition ${
                      statusFilter === st
                        ? 'bg-forest-700 text-white shadow-sm'
                        : 'bg-white text-stone-600 border border-stone-200 hover:border-forest-400'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {/* Projects list */}
            {loading ? (
              <div className="rounded-3xl border border-stone-200 bg-white p-12 text-center text-stone-400">
                Memuat daftar proyek...
              </div>
            ) : filteredProjects.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-stone-300 bg-white p-12 text-center">
                <Layers className="mx-auto h-10 w-10 text-stone-400" />
                <h3 className="mt-3 text-base font-bold text-forest-900">Belum ada proyek yang cocok</h3>
                <p className="mt-1 text-xs text-stone-500">
                  {projects.length === 0
                    ? 'Mulai dengan membuat proyek pertama untuk pelanggan.'
                    : 'Coba ubah kata kunci pencarian atau filter status.'}
                </p>
                <button
                  type="button"
                  onClick={() => setShowCreateProject(true)}
                  className="mt-5 inline-flex items-center gap-2 rounded-full bg-forest-700 px-5 py-2.5 text-xs font-semibold text-white hover:bg-forest-800"
                >
                  <Plus className="h-4 w-4" /> Buat Proyek Baru
                </button>
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2">
                {filteredProjects.map((p) => {
                  const customer =
                    p.customer || customers.find((c) => c.id === p.customer_id);
                  const isDone = p.status === 'Selesai' || p.progress_percentage === 100;

                  return (
                    <div
                      key={p.id}
                      className="group flex flex-col justify-between rounded-3xl border border-stone-200 bg-white p-6 shadow-sm transition hover:shadow-lg hover:border-forest-200"
                    >
                      <div>
                        {/* Top badges */}
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded-full bg-forest-100 px-3 py-1 text-xs font-bold text-forest-800">
                            {p.category}
                          </span>
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                              isDone
                                ? 'bg-emerald-100 text-emerald-800'
                                : p.status === 'Instalasi'
                                ? 'bg-blue-100 text-blue-800'
                                : p.status === 'Finishing'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-stone-100 text-stone-700'
                            }`}
                          >
                            {p.status}
                          </span>
                        </div>

                        {/* Title & Customer */}
                        <h3 className="mt-3 text-lg font-bold text-forest-900 leading-snug">{p.title}</h3>
                        <div className="mt-2 flex items-center gap-2 text-xs text-stone-600">
                          <span>
                            Pelanggan: <strong>{customer?.full_name || 'Pelanggan'}</strong>
                          </span>
                          {customer?.phone && (
                            <a
                              href={`https://wa.me/${customer.phone.replace(/[^0-9]/g, '')}`}
                              target="_blank"
                              rel="noreferrer"
                              title="Chat WhatsApp"
                              className="text-emerald-600 hover:text-emerald-700"
                            >
                              <MessageSquare className="h-3.5 w-3.5" />
                            </a>
                          )}
                        </div>

                        {/* Description */}
                        {p.description && (
                          <p className="mt-2.5 text-xs text-stone-600 line-clamp-2 leading-relaxed">
                            {p.description}
                          </p>
                        )}

                        {/* Meta info */}
                        <div className="mt-4 flex flex-wrap gap-4 text-xs text-stone-500">
                          {p.target_date && (
                            <div className="flex items-center gap-1">
                              <Calendar className="h-3.5 w-3.5 text-stone-400" />
                              <span>Target: {dateFormatter.format(new Date(p.target_date))}</span>
                            </div>
                          )}
                          {p.budget && (
                            <div className="flex items-center gap-1 font-semibold text-stone-700">
                              <span>Biaya: {currencyFormatter.format(p.budget)}</span>
                            </div>
                          )}
                        </div>

                        {/* Progress Bar */}
                        <div className="mt-5">
                          <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
                            <span className="text-forest-900">Progres Pengerjaan</span>
                            <span className="text-wood-600 font-bold">{p.progress_percentage}%</span>
                          </div>
                          <div className="h-2.5 w-full overflow-hidden rounded-full bg-stone-100">
                            <div
                              className={`h-full rounded-full transition-all duration-500 ${
                                isDone ? 'bg-emerald-600' : 'bg-wood-600'
                              }`}
                              style={{ width: `${p.progress_percentage}%` }}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="mt-6 flex items-center justify-between border-t border-stone-100 pt-4">
                        <button
                          type="button"
                          onClick={() => setActiveProgressProject(p)}
                          className="inline-flex items-center gap-2 rounded-2xl bg-forest-700 px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-forest-800 transition"
                        >
                          <TrendingUp className="h-3.5 w-3.5" />
                          Update Progress Harian
                        </button>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setEditingProject(p)}
                            title="Edit Proyek"
                            className="flex h-8 w-8 items-center justify-center rounded-xl text-stone-500 hover:bg-stone-100 hover:text-forest-900"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteProject(p.id, p.title)}
                            title="Hapus Proyek"
                            className="flex h-8 w-8 items-center justify-center rounded-xl text-stone-400 hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: CUSTOMERS */}
        {activeTab === 'customer' && (
          <div className="mt-6 space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-forest-900">Daftar Akun Pelanggan</h2>
                <p className="text-xs text-stone-500">
                  Pelanggan dapat login ke portal untuk memantau foto & catatan progress furnitur harian mereka.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowCreateCustomer(true)}
                className="inline-flex items-center gap-2 rounded-full bg-wood-600 px-4 py-2.5 text-xs font-semibold text-white shadow hover:bg-wood-700"
              >
                <UserPlus className="h-4 w-4" /> + Tambah Akun Customer
              </button>
            </div>

            {customers.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-stone-300 bg-white p-12 text-center">
                <Users className="mx-auto h-10 w-10 text-stone-400" />
                <h3 className="mt-3 text-base font-bold text-forest-900">Belum ada akun customer</h3>
                <p className="mt-1 text-xs text-stone-500">
                  Buatkan akun untuk customer agar mereka dapat login dan melihat proyek mereka.
                </p>
                <button
                  type="button"
                  onClick={() => setShowCreateCustomer(true)}
                  className="mt-5 inline-flex items-center gap-2 rounded-full bg-forest-700 px-5 py-2.5 text-xs font-semibold text-white hover:bg-forest-800"
                >
                  <UserPlus className="h-4 w-4" /> Tambah Customer Pertama
                </button>
              </div>
            ) : (
              <div className="overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-stone-200 bg-stone-50 text-stone-600">
                      <tr>
                        <th className="px-6 py-4 font-bold">Nama Pelanggan</th>
                        <th className="px-6 py-4 font-bold">Email (Login)</th>
                        <th className="px-6 py-4 font-bold">WhatsApp / Telepon</th>
                        <th className="px-6 py-4 font-bold">Alamat</th>
                        <th className="px-6 py-4 font-bold">Proyek Aktif</th>
                        <th className="px-6 py-4 text-right font-bold">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {customers.map((c) => {
                        const custProjects = projects.filter((p) => p.customer_id === c.id);
                        return (
                          <tr key={c.id} className="hover:bg-stone-50/70">
                            <td className="px-6 py-4 font-bold text-forest-900">
                              <div className="flex items-center gap-2">
                                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-forest-100 text-forest-800 font-semibold">
                                  {c.full_name.charAt(0).toUpperCase()}
                                </span>
                                {c.full_name}
                              </div>
                            </td>
                            <td className="px-6 py-4 text-stone-600">{c.email}</td>
                            <td className="px-6 py-4 text-stone-600">
                              {c.phone ? (
                                <a
                                  href={`https://wa.me/${c.phone.replace(/[^0-9]/g, '')}`}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 font-semibold text-emerald-600 hover:underline"
                                >
                                  <MessageSquare className="h-3.5 w-3.5" /> {c.phone}
                                </a>
                              ) : (
                                '-'
                              )}
                            </td>
                            <td className="px-6 py-4 text-stone-500 max-w-xs truncate">
                              {c.address || '-'}
                            </td>
                            <td className="px-6 py-4">
                              <span className="rounded-full bg-forest-50 px-2.5 py-1 text-xs font-semibold text-forest-800">
                                {custProjects.length} Proyek
                              </span>
                            </td>
                            <td className="px-6 py-4 text-right">
                              <button
                                type="button"
                                onClick={() => handleOpenCreateProjectForCustomer(c.id)}
                                className="inline-flex items-center gap-1 rounded-xl bg-forest-50 px-3 py-1.5 text-xs font-semibold text-forest-800 hover:bg-forest-100"
                              >
                                <Plus className="h-3 w-3" /> Buat Proyek
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: HARGA MATERIAL & BAHAN (ADMIN ONLY) */}
        {activeTab === 'harga' && (
          <div className="mt-6">
            <MaterialPriceManager />
          </div>
        )}
      </div>

      {/* Modals */}
      {showCreateCustomer && (
        <CreateCustomerModal
          onClose={() => setShowCreateCustomer(false)}
          onCreated={(newCust) => {
            setCustomers((prev) => [newCust, ...prev]);
          }}
        />
      )}

      {showCreateProject && (
        <CreateProjectModal
          customers={customers}
          preselectedCustomerId={preselectedCustId}
          onClose={() => setShowCreateProject(false)}
          onCreated={(newProj) => {
            setProjects((prev) => [newProj, ...prev]);
          }}
        />
      )}

      {activeProgressProject && (
        <DailyProgressModal
          project={activeProgressProject}
          onClose={() => setActiveProgressProject(null)}
          onProjectUpdated={(updated) => {
            setProjects((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
            setActiveProgressProject(updated);
          }}
        />
      )}

      {editingProject && (
        <EditProjectModal
          project={editingProject}
          onClose={() => setEditingProject(null)}
          onUpdated={(updated) => {
            setProjects((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
          }}
        />
      )}
    </main>
  );
}
