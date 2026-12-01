import { Mail, MapPin, MessageCircle } from 'lucide-react';
import { consultationWhatsappUrl, siteConfig } from '@/lib/siteConfig';

export default function ContactPage() {
  const directionsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(siteConfig.address)}`;

  return (
    <main className="bg-stone-50 pb-16 pt-32 sm:pb-24 sm:pt-40">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <h1 className="text-4xl font-extrabold tracking-tight text-forest-900 sm:text-5xl">
          Hubungi Andika Interior
        </h1>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed">
          Ceritakan kebutuhan furnitur atau interior Anda. Hubungi kami untuk menjadwalkan konsultasi
          dan survei gratis.
        </p>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          <section className="min-w-0 rounded-2xl border border-stone-200 bg-white p-6">
            <MessageCircle className="h-6 w-6 text-wood-600" aria-hidden="true" />
            <h2 className="mt-4 text-xl font-bold text-forest-900">WhatsApp</h2>
            <p className="mt-2">+{siteConfig.whatsappNumber}</p>
            <a href={consultationWhatsappUrl} className="mt-4 inline-block font-bold text-forest-700 underline underline-offset-4">
              Mulai percakapan
            </a>
          </section>
          <section className="min-w-0 rounded-2xl border border-stone-200 bg-white p-6">
            <Mail className="h-6 w-6 text-wood-600" aria-hidden="true" />
            <h2 className="mt-4 text-xl font-bold text-forest-900">Email</h2>
            <a href={`mailto:${siteConfig.email}`} className="mt-2 block break-words font-bold text-forest-700 underline underline-offset-4">
              {siteConfig.email}
            </a>
          </section>
          <section className="min-w-0 rounded-2xl border border-stone-200 bg-white p-6">
            <MapPin className="h-6 w-6 text-wood-600" aria-hidden="true" />
            <h2 className="mt-4 text-xl font-bold text-forest-900">Workshop</h2>
            <p className="mt-2 leading-relaxed">{siteConfig.address}</p>
            <p className="mt-2">Senin–Sabtu, 08.00–17.00 WIB</p>
            <a href={directionsUrl} className="mt-4 inline-block font-bold text-forest-700 underline underline-offset-4">
              Lihat di Google Maps
            </a>
          </section>
        </div>
      </div>
    </main>
  );
}
