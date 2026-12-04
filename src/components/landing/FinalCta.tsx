import { ArrowRight, MapPin, MessageCircle } from 'lucide-react';
import { consultationWhatsappUrl, siteConfig } from '@/lib/siteConfig';

export default function FinalCta({ showWorkshopLink = false }: { showWorkshopLink?: boolean }) {
  return (
    <section className="w-full max-w-full overflow-hidden bg-stone-50 px-4 py-20 sm:px-6 sm:py-24 lg:px-8 md:py-32">
      <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[2rem] bg-forest-900 px-6 py-12 text-center text-white shadow-2xl sm:px-8 md:px-16 md:py-24">
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-wood-500/20 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-forest-500/30 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative">
          <span className="inline-flex items-center gap-2 rounded-full bg-wood-600 px-4 py-1.5 text-sm font-bold text-white">
            <MapPin className="h-4 w-4" aria-hidden="true" />
            Konsultasi dan Survei
          </span>

          <h2 className="mx-auto mt-8 max-w-3xl text-3xl font-bold leading-[1.2] md:text-5xl">
            Jadwalkan Survei untuk Proyek Furnitur Anda
          </h2>
          <p className="mx-auto mt-6 max-w-2xl text-base leading-[1.5] text-forest-100/90 md:text-lg">
            Ceritakan kebutuhan dan ukuran ruang Anda lewat WhatsApp. Konsultasi dan survei gratis
            tersedia untuk {siteConfig.serviceArea}.
          </p>

          <a
            href={consultationWhatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group mt-10 inline-flex items-center justify-center gap-3 rounded-full bg-wood-600 px-8 py-5 text-lg font-bold text-white shadow-xl transition-all hover:-translate-y-1 hover:bg-wood-700 hover:shadow-2xl"
          >
            <MessageCircle className="h-6 w-6" aria-hidden="true" />
            Jadwalkan lewat WhatsApp
            <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </a>
          <p className="mt-6 text-sm text-forest-100/80">Jam workshop: {siteConfig.workshopHours}</p>
          {showWorkshopLink && (
            <a
              href={siteConfig.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-white underline underline-offset-4"
            >
              <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
              Lihat Lokasi Workshop
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
