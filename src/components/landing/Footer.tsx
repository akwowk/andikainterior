import { Instagram, Mail, MapPin, MessageCircle } from 'lucide-react';
import { buildWhatsappUrl, navLinks, siteConfig } from '@/lib/siteConfig';

const footerLinks = [
  ...navLinks,
  { label: 'Solusi', href: '/#solusi' },
  { label: 'Portofolio', href: '/#portofolio' },
  { label: 'Harga', href: '/#harga' },
  { label: 'FAQ', href: '/#faq' },
];

function TikTokIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5c-1.42 0-2.6-1.16-2.6-2.6 0-1.72 1.66-3.01 3.37-2.48V9.66c-3.45-.46-6.47 2.22-6.47 5.64 0 3.33 2.76 5.7 5.69 5.7 3.14 0 5.69-2.55 5.69-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48z" />
    </svg>
  );
}

export default function Footer() {
  return (
    <footer className="bg-white pb-10 pt-16 sm:pt-20 w-full max-w-full overflow-hidden">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 border-b border-stone-200 pb-14 md:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-1">
            <a href="/" className="flex items-center gap-2.5">
              <img
                src={siteConfig.logoPath}
                alt=""
                width={500}
                height={500}
                loading="lazy"
                className="h-10 w-10 rounded-xl object-cover shadow"
              />
              <span className="text-lg font-bold tracking-tight text-forest-900">{siteConfig.name}</span>
            </a>
            <p className="mt-5 max-w-xs text-sm leading-[1.5] text-stone-600">
              Custom furniture presisi untuk kitchen set, lemari, dan interior impian yang pas dengan ruang dan budget
              Anda.
            </p>
            <div className="mt-6 flex items-center gap-3">
              <a
                href={siteConfig.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-stone-100 text-forest-900 transition-colors hover:bg-forest-700 hover:text-white"
              >
                <Instagram className="h-5 w-5" />
              </a>
              <a
                href={siteConfig.tiktokUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="TikTok"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-stone-100 text-forest-900 transition-colors hover:bg-forest-700 hover:text-white"
              >
                <TikTokIcon className="h-5 w-5" />
              </a>
            </div>
          </div>

          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-forest-900">Navigasi</h2>
            <ul className="mt-5 flex flex-col gap-3">
              {footerLinks.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className="text-sm text-stone-600 transition-colors hover:text-forest-700">
                    {link.label}
                  </a>
                </li>
              ))}
              <li>
                <a href="/login/" className="text-sm font-semibold text-wood-600 transition-colors hover:text-wood-700">
                  Portal Proyek / Login
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-forest-900">Workshop</h2>
            <p className="mt-5 flex gap-3 text-sm leading-[1.5] text-stone-600">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-wood-600" aria-hidden="true" />
              <span>
                {siteConfig.address}
                <a
                  href={siteConfig.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-flex min-h-11 items-center font-semibold text-forest-800 underline underline-offset-4"
                >
                  Lihat di Google Maps
                </a>
              </span>
            </p>
          </div>

          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-forest-900">Kontak</h2>
            <ul className="mt-5 flex flex-col gap-4">
              <li>
                <a
                  href={buildWhatsappUrl(`Halo ${siteConfig.name}, saya ingin bertanya.`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 text-sm font-semibold text-forest-800 transition-colors hover:text-forest-600"
                >
                  <MessageCircle className="h-4 w-4 text-wood-600" aria-hidden="true" />
                  WhatsApp: {siteConfig.whatsappNumber}
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${siteConfig.email}`}
                  className="flex items-center gap-3 text-sm font-semibold text-forest-800 transition-colors hover:text-forest-600"
                >
                  <Mail className="h-4 w-4 text-wood-600" aria-hidden="true" />
                  {siteConfig.email}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col gap-2 pt-8 text-sm text-stone-500 md:flex-row md:items-center md:justify-between">
          <p>&copy; {new Date().getFullYear()} {siteConfig.name}. Hak cipta dilindungi.</p>
          <p>Dibuat dengan presisi untuk rumah Anda.</p>
        </div>
      </div>
    </footer>
  );
}
