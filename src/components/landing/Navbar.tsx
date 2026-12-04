import { useEffect, useState } from 'react';
import { Layers, LogIn, LogOut, Menu, ShieldCheck, X } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { consultationWhatsappUrl, navLinks, siteConfig } from '@/lib/siteConfig';

export default function Navbar({ currentPath }: { currentPath: string }) {
  const { user, isAdmin, isCustomer, logout } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled || menuOpen
          ? 'border-b border-stone-200 bg-white/95 shadow-sm backdrop-blur-md'
          : 'bg-white/0'
      }`}
    >
      <div className="mx-auto flex h-20 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <a href="/" className="flex items-center gap-2 sm:gap-2.5">
          <img
            src={siteConfig.logoPath}
            alt=""
            width={500}
            height={500}
            className="h-9 w-9 sm:h-10 sm:w-10 rounded-xl object-cover shadow"
          />
          <span className="text-base sm:text-lg font-bold tracking-tight text-forest-900 truncate max-w-[200px] sm:max-w-none">
            {siteConfig.name}
          </span>
        </a>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Navigasi utama">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              aria-current={currentPath === link.href ? 'page' : undefined}
              className="text-sm font-semibold text-stone-600 transition-colors hover:text-forest-700 aria-[current=page]:text-forest-800 aria-[current=page]:underline aria-[current=page]:underline-offset-4"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          {user ? (
            <div className="hidden items-center gap-2 md:flex">
              {isAdmin && (
                <a
                  href="/admin/"
                  className="inline-flex items-center gap-1.5 rounded-full bg-forest-700 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-forest-800"
                >
                  <ShieldCheck className="h-4 w-4" />
                  Dashboard Admin
                </a>
              )}
              {isCustomer && (
                <a
                  href="/customer/"
                  className="inline-flex items-center gap-1.5 rounded-full bg-forest-700 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-forest-800"
                >
                  <Layers className="h-4 w-4" />
                  Proyek Saya
                </a>
              )}
              <button
                type="button"
                onClick={() => logout()}
                title="Keluar"
                className="flex h-9 w-9 items-center justify-center rounded-full text-stone-500 hover:bg-stone-100 hover:text-red-600"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <a
              href="/login/"
              className="hidden items-center gap-1.5 rounded-full border border-forest-600/30 bg-forest-50/50 px-4 py-2 text-xs font-bold text-forest-900 transition hover:bg-forest-100 md:inline-flex"
            >
              <LogIn className="h-3.5 w-3.5 text-forest-700" />
              Masuk
            </a>
          )}

          <a
            href={consultationWhatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden rounded-full bg-wood-600 px-5 py-2 text-xs font-semibold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-wood-700 hover:shadow-md md:inline-flex"
          >
            Konsultasi Gratis
          </a>

          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            className="flex h-10 w-10 items-center justify-center rounded-full text-forest-900 transition-colors hover:bg-stone-100 md:hidden"
            aria-label={menuOpen ? 'Tutup menu' : 'Buka menu'}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="border-t border-stone-200 bg-white px-4 sm:px-6 pb-6 pt-2 md:hidden w-full max-w-full overflow-hidden shadow-lg">
          <nav className="flex flex-col" aria-label="Navigasi mobile">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                aria-current={currentPath === link.href ? 'page' : undefined}
                onClick={() => setMenuOpen(false)}
                className="border-b border-stone-100 py-3.5 text-base font-semibold text-forest-900 aria-[current=page]:underline aria-[current=page]:underline-offset-4"
              >
                {link.label}
              </a>
            ))}

            {user ? (
              <div className="border-b border-stone-100 py-4 space-y-2">
                <p className="text-xs text-stone-400 font-semibold uppercase">
                  Masuk sebagai: {user.full_name} ({user.role})
                </p>
                {isAdmin && (
                  <a
                    href="/admin/"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2 font-bold text-forest-800"
                  >
                    <ShieldCheck className="h-4 w-4" /> Dashboard Admin
                  </a>
                )}
                {isCustomer && (
                  <a
                    href="/customer/"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2 font-bold text-forest-800"
                  >
                    <Layers className="h-4 w-4" /> Proyek Saya
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    setMenuOpen(false);
                  }}
                  className="flex items-center gap-2 font-semibold text-red-600 pt-2"
                >
                  <LogOut className="h-4 w-4" /> Keluar dari Akun
                </button>
              </div>
            ) : (
              <a
                href="/login/"
                onClick={() => setMenuOpen(false)}
                className="border-b border-stone-100 py-3.5 text-base font-semibold text-forest-900 flex items-center gap-2"
              >
                <LogIn className="h-4 w-4 text-forest-700" /> Masuk ke Portal
              </a>
            )}
          </nav>
          <a
            href={consultationWhatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 flex w-full items-center justify-center rounded-full bg-wood-600 px-5 py-3 text-sm font-semibold text-white"
          >
            Konsultasi & Survey Gratis
          </a>
        </div>
      )}
    </header>
  );
}
