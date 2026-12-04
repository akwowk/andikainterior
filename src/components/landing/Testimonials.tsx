import { Star } from 'lucide-react';
import { siteConfig } from '@/lib/siteConfig';
import SectionHeading from '@/components/landing/SectionHeading';

const testimonials = [
  {
    quote:
      'Kitchen set dikirim dan dipasang tepat di tanggal yang dijanjikan. Plywood-nya solid, HPL-nya mulus, dan tidak ada satu pun laci yang bermasalah.',
    name: 'Rina Wijaya',
    role: 'Pemilik rumah, Tegal',
    initials: 'RW',
  },
  {
    quote:
      'Rumah kami kecil, tapi lemari dari Andika terasa pas di setiap sudut. Surveynya detail, gambar desain membantu kami membayangkan hasil akhirnya.',
    name: 'Dimas Pratama',
    role: 'Pasangan muda, Pekalongan',
    initials: 'DP',
  },
  {
    quote:
      'Saya khawatir soal harga di akhir. Ternyata rincian biayanya jelas sejak awal dan tidak ada tambahan. Kualitas bahannya juga jauh di atas ekspektasi.',
    name: 'Sari Anggraini',
    role: 'Pengusaha, Brebes',
    initials: 'SA',
  },
];

export default function Testimonials() {
  return (
    <section className="bg-white py-20 sm:py-24 md:py-32 w-full max-w-full overflow-hidden">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Testimoni"
          title={`Pengalaman Pelanggan ${siteConfig.name}`}
          description="Cerita tentang pemasangan kitchen set, perencanaan lemari, dan rincian biaya proyek."
        />

        <div className="mt-16 grid gap-6 md:grid-cols-3">
          {testimonials.map((item) => (
            <figure
              key={item.name}
              className="flex flex-col rounded-3xl border border-stone-200 bg-white p-8 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
            >
              <div className="flex gap-1 text-wood-500" role="img" aria-label="Rating 5 dari 5">
                {Array.from({ length: 5 }).map((_, index) => (
                  <Star key={index} className="h-4 w-4 fill-current" aria-hidden="true" />
                ))}
              </div>
              <blockquote className="mt-6 flex-1 text-base leading-[1.5] text-forest-900">
                &ldquo;{item.quote}&rdquo;
              </blockquote>
              <figcaption className="mt-8 flex items-center gap-4 border-t border-stone-100 pt-6">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-forest-700 text-sm font-bold text-white">
                  {item.initials}
                </span>
                <span>
                  <span className="block font-bold text-forest-900">{item.name}</span>
                  <span className="block text-sm text-stone-500">{item.role}</span>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
