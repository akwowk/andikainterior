import { useState, type FormEvent } from 'react';
import { Eye, EyeOff, Lock, LogIn, Mail, ShieldAlert, Sparkles, Trees } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { DEFAULT_ADMIN_EMAIL, DEFAULT_ADMIN_PASSWORD } from '@/lib/auth';
import { siteConfig } from '@/lib/siteConfig';

export default function LoginPage() {
  const { login, isLoading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !password) {
      setError('Mohon lengkapi email dan password.');
      return;
    }

    setSubmitting(true);
    try {
      const profile = await login(email, password);
      if (profile.role === 'admin') {
        window.location.hash = '#/admin';
      } else {
        window.location.hash = '#/customer';
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login gagal. Periksa email dan password Anda.');
    } finally {
      setSubmitting(false);
    }
  }

  function fillAdminCredentials() {
    setEmail(DEFAULT_ADMIN_EMAIL);
    setPassword(DEFAULT_ADMIN_PASSWORD);
    setError(null);
  }

  function fillCustomerCredentials() {
    setEmail('rina@gmail.com');
    setPassword('rina123');
    setError(null);
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-stone-50 px-6 py-28 md:py-36">
      <div className="w-full max-w-md">
        {/* Brand Header */}
        <div className="text-center">
          <a href="#top" className="inline-flex items-center gap-2.5">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-forest-700 text-white shadow-md">
              <Trees className="h-6 w-6" aria-hidden="true" />
            </span>
            <span className="text-2xl font-bold tracking-tight text-forest-900">{siteConfig.name}</span>
          </a>
          <h1 className="mt-6 text-2xl font-bold tracking-tight text-forest-900 md:text-3xl">
            Masuk ke Portal
          </h1>
          <p className="mt-2 text-sm text-stone-600">
            Akses dashboard proyek khusus Admin & Pelanggan Andika Interior
          </p>
        </div>

        {/* Form Card */}
        <div className="mt-8 overflow-hidden rounded-3xl border border-stone-200 bg-white p-7 shadow-xl md:p-9">
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div
                role="alert"
                className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
              >
                <ShieldAlert className="h-5 w-5 shrink-0 text-red-600" />
                <p>{error}</p>
              </div>
            )}

            <div>
              <label htmlFor="login-email" className="block text-sm font-semibold text-forest-900">
                Email
              </label>
              <div className="relative mt-2">
                <Mail className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-stone-400" />
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@email.com"
                  required
                  autoComplete="email"
                  className="w-full rounded-2xl border border-stone-200 bg-white py-3 pl-12 pr-4 text-sm text-forest-900 placeholder:text-stone-400 transition-colors focus:border-forest-600 focus:outline-none focus:ring-4 focus:ring-forest-100"
                />
              </div>
            </div>

            <div>
              <label htmlFor="login-password" className="block text-sm font-semibold text-forest-900">
                Password
              </label>
              <div className="relative mt-2">
                <Lock className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-stone-400" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  autoComplete="current-password"
                  className="w-full rounded-2xl border border-stone-200 bg-white py-3 pl-12 pr-12 text-sm text-forest-900 placeholder:text-stone-400 transition-colors focus:border-forest-600 focus:outline-none focus:ring-4 focus:ring-forest-100"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting || isLoading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-forest-700 py-3.5 text-sm font-semibold text-white shadow-md transition-all hover:bg-forest-800 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60"
            >
              <LogIn className="h-4 w-4" />
              {submitting ? 'Memproses...' : 'Masuk ke Akun'}
            </button>
          </form>

          {/* Quick Demo fill helpers */}
          <div className="mt-6 rounded-2xl border border-dashed border-forest-200 bg-forest-50/70 p-4 space-y-3">
            <div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-forest-800">
                  <Sparkles className="h-3.5 w-3.5 text-wood-600" /> Akun Demo Admin
                </span>
                <button
                  type="button"
                  onClick={fillAdminCredentials}
                  className="text-xs font-semibold text-wood-700 underline hover:text-wood-800"
                >
                  Gunakan Akun Ini
                </button>
              </div>
              <p className="mt-1 text-xs text-forest-900">
                Email: <code className="font-mono text-forest-700">{DEFAULT_ADMIN_EMAIL}</code> | Pass: <code className="font-mono text-forest-700">{DEFAULT_ADMIN_PASSWORD}</code>
              </p>
            </div>

            <div className="border-t border-forest-200/50 pt-2.5">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-forest-800">
                  <Sparkles className="h-3.5 w-3.5 text-wood-600" /> Akun Demo Customer
                </span>
                <button
                  type="button"
                  onClick={fillCustomerCredentials}
                  className="text-xs font-semibold text-wood-700 underline hover:text-wood-800"
                >
                  Gunakan Akun Ini
                </button>
              </div>
              <p className="mt-1 text-xs text-forest-900">
                Email: <code className="font-mono text-forest-700">rina@gmail.com</code> | Pass: <code className="font-mono text-forest-700">rina123</code>
              </p>
            </div>
          </div>

          <div className="mt-6 border-t border-stone-100 pt-4 text-center">
            <p className="text-xs text-stone-500">
              Belum memiliki akun pelanggan? Akun dibuatkan langsung oleh tim Andika Interior saat Anda memesan furnitur.
            </p>
          </div>
        </div>

        <div className="mt-6 text-center">
          <a href="#top" className="text-xs font-semibold text-stone-500 hover:text-forest-700">
            ← Kembali ke Beranda
          </a>
        </div>
      </div>
    </main>
  );
}
