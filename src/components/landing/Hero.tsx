import { ArrowRight, BadgeCheck, Clock, Star } from 'lucide-react';
import { consultationWhatsappUrl, siteConfig } from '@/lib/siteConfig';

const trustPoints = [
  { icon: BadgeCheck, label: 'Desain sesuai ukuran ruang' },
  { icon: Clock, label: 'Jadwal disepakati bersama' },
  { icon: Star, label: 'Pemasangan di lokasi' },
];

export default function Hero() {
  return (
    <section id="top" className="relative w-full max-w-full overflow-hidden bg-stone-50 pt-28 sm:pt-32 md:pt-40">
      <div className="mx-auto grid max-w-6xl items-center gap-10 sm:gap-16 px-4 sm:px-6 pb-20 lg:grid-cols-2 lg:gap-12 lg:px-8 lg:pb-32">
        <div className="animate-fadeUp">
          <span className="inline-flex items-center gap-2 rounded-full border border-forest-200 bg-white px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-forest-700">
            <span className="h-2 w-2 rounded-full bg-forest-500" aria-hidden="true" />
            Workshop furnitur di Tegal
          </span>

          <h1 className="mt-5 text-3xl font-bold leading-[1.18] tracking-tight text-forest-900 sm:text-4xl md:text-5xl lg:text-[3.5rem] break-words">
            Jasa Kitchen Set &amp; Furnitur Custom di Tegal
          </h1>

          <p className="mt-5 max-w-xl text-sm leading-[1.6] text-stone-600 sm:text-base md:text-lg">
            Interior impian yang pas dengan ruang dan anggaran Anda. Kami merancang, membuat, dan memasang
            kitchen set, lemari pakaian custom, dan furnitur ruang TV di {siteConfig.serviceArea}.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <a
              href={consultationWhatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center justify-center gap-2 rounded-full bg-wood-600 px-6 py-3.5 text-sm sm:text-base font-semibold text-white shadow-lg shadow-wood-900/20 transition-all hover:-translate-y-0.5 hover:bg-wood-700 hover:shadow-xl"
            >
              Konsultasi &amp; Survei Gratis
              <ArrowRight className="h-4 w-4 sm:h-5 sm:w-5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </a>
            <a
              href="#portofolio"
              className="inline-flex items-center justify-center rounded-full px-6 py-3.5 text-sm sm:text-base font-semibold text-forest-800 transition-colors hover:text-forest-600"
            >
              Lihat Portofolio Furnitur
            </a>
          </div>

          <ul className="mt-10 grid gap-3 border-t border-stone-200 pt-6 sm:grid-cols-3">
            {trustPoints.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-2.5 text-xs sm:text-sm font-semibold text-forest-900">
                <span className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-lg bg-forest-50 text-forest-700">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <span>{label}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative isolate animate-fadeUp [animation-delay:150ms] max-w-full">
          <div className="absolute -inset-2 sm:-inset-4 -z-10 rounded-[2rem] bg-forest-100" aria-hidden="true" />
          <img
            src="/images/img2.webp"
            alt="Kamar tidur dengan lemari putih di kedua sisi dan panel motif marmer di belakang ranjang"
            width={3264}
            height={2448}
            className="aspect-[4/5] w-full rounded-2xl sm:rounded-3xl object-cover shadow-2xl sm:aspect-[5/4] lg:aspect-[4/5]"
            loading="eager"
            fetchPriority="high"
          />
          <div className="absolute -bottom-5 left-4 hidden rounded-2xl bg-white p-4 sm:p-5 shadow-xl sm:block">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-wood-600">Survei lokasi</p>
            <p className="mt-1 text-base sm:text-lg font-bold text-forest-900">Gratis</p>
          </div>
        </div>
      </div>
    </section>
  );
}
