import { useState, type FormEvent } from 'react';
import { siteConfig } from '@/lib/siteConfig';
import { Eye, EyeOff, Loader2, MessageSquare, Sparkles, UserPlus, X } from 'lucide-react';
import { createCustomer } from '@/lib/auth';
import type { UserProfile } from '@/types/auth';

interface CreateCustomerModalProps {
  onClose: () => void;
  onCreated: (customer: UserProfile) => void;
}

const inputClass =
  'w-full rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm text-forest-900 placeholder:text-stone-400 transition-colors focus:border-forest-600 focus:outline-none focus:ring-4 focus:ring-forest-100';

export default function CreateCustomerModal({ onClose, onCreated }: CreateCustomerModalProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('andika123');
  const [showPassword, setShowPassword] = useState(false);
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdCustomer, setCreatedCustomer] = useState<{
    profile: UserProfile;
    pass: string;
  } | null>(null);

  function generateRandomPassword() {
    const chars = 'abcdefghjkmnpqrstuvwxyz23456789';
    let pass = 'ark-';
    for (let i = 0; i < 6; i++) {
      pass += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setPassword(pass);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!fullName.trim() || !email.trim() || !password) {
      setError('Nama, email, dan password wajib diisi.');
      return;
    }

    setSubmitting(true);
    try {
      const profile = await createCustomer({
        full_name: fullName.trim(),
        email: email.trim().toLowerCase(),
        password,
        phone: phone.trim() || undefined,
        address: address.trim() || undefined,
      });

      setCreatedCustomer({ profile, pass: password });
      onCreated(profile);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal membuat akun customer.');
    } finally {
      setSubmitting(false);
    }
  }

  function handleSendWhatsApp() {
    if (!createdCustomer) return;
    const phoneClean = (createdCustomer.profile.phone || '').replace(/[^0-9]/g, '');
    const waNumber = phoneClean.startsWith('0') ? '62' + phoneClean.slice(1) : phoneClean;
    const loginUrl = new URL('/login/', window.location.origin).href;
    const message = `Halo Bapak/Ibu ${createdCustomer.profile.full_name},
Akun portal pemantauan progress furnitur Anda di ${siteConfig.name} telah aktif!

Detail Login Anda:
📧 Email: ${createdCustomer.profile.email}
🔑 Password: ${createdCustomer.pass}
🔗 Tautan Login: ${loginUrl}

Melalui portal ini, Anda dapat memantau dokumentasi foto dan progress harian pengerjaan furnitur Anda secara langsung.
Terima kasih!`;

    window.open(`https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`, '_blank');
  }

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 sm:p-6 bg-forest-950/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
    >
      <div className="relative flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-stone-200 px-6 py-5">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest-100 text-forest-800">
              <UserPlus className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-lg font-bold text-forest-900">
                {createdCustomer ? 'Akun Customer Berhasil Dibuat!' : 'Tambah Akun Customer'}
              </h2>
              <p className="text-xs text-stone-500">
                {createdCustomer
                  ? 'Bagikan informasi akun kepada customer'
                  : 'Customer dapat login untuk melihat progress proyek'}
              </p>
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

        {createdCustomer ? (
          <div className="overflow-y-auto p-6 space-y-5">
            <div className="rounded-2xl bg-forest-50 p-5 border border-forest-200 text-sm">
              <p className="font-bold text-forest-900 text-base mb-3">Informasi Akun Customer:</p>
              <div className="space-y-1.5 text-forest-800">
                <p>
                  <strong>Nama:</strong> {createdCustomer.profile.full_name}
                </p>
                <p>
                  <strong>Email:</strong> {createdCustomer.profile.email}
                </p>
                <p>
                  <strong>Password:</strong> <code className="font-mono bg-white px-2 py-0.5 rounded border border-forest-200">{createdCustomer.pass}</code>
                </p>
                {createdCustomer.profile.phone && (
                  <p>
                    <strong>No. WhatsApp:</strong> {createdCustomer.profile.phone}
                  </p>
                )}
              </div>
            </div>

            {createdCustomer.profile.phone && (
              <button
                type="button"
                onClick={handleSendWhatsApp}
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-wood-600 py-3.5 text-sm font-semibold text-white shadow transition hover:bg-wood-700"
              >
                <MessageSquare className="h-4 w-4" />
                Kirim Info Login via WhatsApp
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="w-full rounded-2xl border border-stone-200 py-3 text-sm font-semibold text-forest-900 hover:bg-stone-50"
            >
              Selesai & Tutup
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-y-auto">
            <div className="grid gap-4 p-6">
              {error && (
                <p className="rounded-2xl bg-red-50 p-3 text-xs font-medium text-red-700">{error}</p>
              )}

              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold text-forest-900">
                  Nama Lengkap Customer <span className="text-red-500">*</span>
                </span>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Contoh: Ibu Rina Setiawan"
                  className={inputClass}
                />
              </label>

              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold text-forest-900">
                  Email Customer <span className="text-red-500">*</span>
                </span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="rina@gmail.com"
                  className={inputClass}
                />
              </label>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label htmlFor="cust-pass" className="text-xs font-semibold text-forest-900">
                    Password Customer <span className="text-red-500">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={generateRandomPassword}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-wood-600 hover:text-wood-700"
                  >
                    <Sparkles className="h-3 w-3" /> Acak Password
                  </button>
                </div>
                <div className="relative">
                  <input
                    id="cust-pass"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimal 6 karakter"
                    className={`${inputClass} pr-11 font-mono`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold text-forest-900">
                  Nomor WhatsApp / HP
                </span>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="085939494524"
                  className={inputClass}
                />
              </label>

              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold text-forest-900">
                  Alamat Pengiriman / Pemasangan
                </span>
                <textarea
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Contoh: Jl, H. Mansyur, Tegal"
                  className={`${inputClass} resize-none`}
                />
              </label>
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
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-full bg-forest-700 px-6 py-2.5 text-sm font-semibold text-white shadow hover:bg-forest-800 disabled:opacity-60"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                {submitting ? 'Menyimpan...' : 'Buat Akun Customer'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

