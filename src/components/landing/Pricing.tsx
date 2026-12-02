
import { Check } from 'lucide-react';
import { buildWhatsappUrl } from '@/lib/siteConfig';

const packages = [
  {
    name: 'Lemari dan Rak per Meter Lari',
    description:
      'Kisaran per meter lari untuk lemari atau rak custom. Ukuran dan material menentukan penawaran akhir.',
    minPrice: 'Rp 1.200.000',
    maxPrice: 'Rp 2.500.000',
    benefits: [
      'Survei dan konsultasi desain gratis',
      'Gratis engsel slow motion',
      'Pemasangan di lokasi',
      'Gratis ongkir area Tegal, Brebes, Pemalang, dan sekitarnya',
    ],
    highlighted: false,
  },
  {
    name: 'Paket Kitchen Set Minimalis',
    description:
      'Solusi dapur lengkap dengan top table dan lemari atas-bawah yang dirancang untuk ruang Anda.',
    minPrice: 'Rp 8.500.000',
    maxPrice: 'Rp 15.000.000',
    benefits: [
      'Gratis engsel slow motion dan rel laci',
      'Gratis ongkir dan pemasangan',
      'Top table HPL atau granit',
      'Garansi konstruksi 1 tahun',
    ],
    highlighted: true,
  },
  {
    name: 'Paket Full Furnished Studio',
    description:
      'Satu paket lengkap untuk apartemen atau studio, dari dapur hingga ruang tidur.',
    minPrice: 'Rp 25.000.000',
    maxPrice: 'Rp 50.000.000',
    benefits: [
      'Kitchen set, lemari, dan meja TV',
      'Desain interior lengkap',
      'Prioritas jadwal pengerjaan',
      'Garansi konstruksi 1 tahun',
    ],
    highlighted: false,
  },
];

export default function Pricing() {
  return (
    <section id="harga" className="scroll-mt-20 bg-stone-50 py-20 sm:py-24 md:py-32 w-full max-w-full overflow-hidden">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-wood-600">
            Paket & Harga
          </p>

          <h2 className="mt-4 text-3xl font-bold leading-tight text-forest-900 md:text-4xl md:leading-[1.25] lg:text-[2.75rem] lg:leading-[1.2]">
            Kisaran Harga Kitchen Set dan Furnitur Custom
          </h2>

          <p className="mt-5 text-base leading-[1.5] text-stone-600 md:text-lg">
            Kitchen set ditampilkan sebagai paket, sedangkan lemari dan rak memiliki kisaran per meter lari.
            Harga akhir mengikuti ukuran, material, dan lingkup pemasangan.
          </p>
        </div>

        <div className="mt-16 grid items-stretch gap-6 lg:grid-cols-3">
          {packages.map((pkg) => (
            <article
              key={pkg.name}
              className={`relative flex flex-col rounded-3xl p-6 sm:p-8 transition-all duration-300 hover:-translate-y-1 ${
                pkg.highlighted
                  ? 'bg-forest-900 text-white shadow-2xl ring-1 ring-forest-700 lg:-my-4 lg:py-12'
                  : 'border border-stone-200 bg-white shadow-sm hover:shadow-xl'
              }`}
            >
              {pkg.highlighted && (
                <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-wood-600 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-white shadow-md">
                  Paling Diminati
                </span>
              )}

              <h3
                className={`text-xl font-bold leading-[1.25] ${
                  pkg.highlighted ? 'text-white' : 'text-forest-900'
                }`}
              >
                {pkg.name}
              </h3>

              <p
                className={`mt-3 text-sm leading-[1.5] ${
                  pkg.highlighted ? 'text-forest-100/90' : 'text-stone-600'
                }`}
              >
                {pkg.description}
              </p>

              {/* Rentang Harga */}
              <div
                className={`mt-8 border-y py-6 ${
                  pkg.highlighted ? 'border-white/10' : 'border-stone-200'
                }`}
              >
                <p
                  className={`text-xs font-semibold uppercase tracking-wider ${
                    pkg.highlighted ? 'text-wood-200' : 'text-stone-500'
                  }`}
                >
                  Estimasi Harga
                </p>

                <div className="mt-4 space-y-4">
                  <div>
                    <p
                      className={`text-xs ${
                        pkg.highlighted
                          ? 'text-forest-100/70'
                          : 'text-stone-500'
                      }`}
                    >
                      Mulai dari
                    </p>

                    <p
                      className={`mt-1 text-3xl font-bold tracking-tight ${
                        pkg.highlighted ? 'text-white' : 'text-forest-900'
                      }`}
                    >
                      {pkg.minPrice}
                    </p>
                  </div>

                  <div>
                    <p
                      className={`text-xs ${
                        pkg.highlighted
                          ? 'text-forest-100/70'
                          : 'text-stone-500'
                      }`}
                    >
                      Sampai
                    </p>

                    <p
                      className={`mt-1 text-xl font-semibold ${
                        pkg.highlighted ? 'text-white' : 'text-forest-900'
                      }`}
                    >
                      {pkg.maxPrice}
                    </p>
                  </div>
                </div>
              </div>

              {/* Benefit Paket */}
              <ul className="mt-8 flex flex-1 flex-col gap-4">
                {pkg.benefits.map((benefit) => (
                  <li
                    key={benefit}
                    className="flex items-start gap-3 text-sm leading-[1.5]"
                  >
                    <span
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                        pkg.highlighted
                          ? 'bg-wood-500 text-white'
                          : 'bg-forest-100 text-forest-700'
                      }`}
                    >
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>

                    <span
                      className={
                        pkg.highlighted ? 'text-white' : 'text-stone-700'
                      }
                    >
                      {benefit}
                    </span>
                  </li>
                ))}
              </ul>

              {/* Tombol WhatsApp */}
              <a
                href={buildWhatsappUrl(
                  `Halo Andika Interior, saya tertarik dengan ${pkg.name}.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className={`mt-10 inline-flex items-center justify-center rounded-full px-6 py-3.5 text-sm font-semibold transition-all hover:-translate-y-0.5 ${
                  pkg.highlighted
                    ? 'bg-wood-600 text-white shadow-lg hover:bg-wood-700'
                    : 'border border-forest-700 text-forest-800 hover:bg-forest-700 hover:text-white'
                }`}
              >
                Pilih Paket Ini
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
