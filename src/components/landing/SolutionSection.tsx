import { Layers, Receipt, Ruler, ShieldCheck } from 'lucide-react';
import SectionHeading from '@/components/landing/SectionHeading';

const solutions = [
  {
    icon: Layers,
    title: 'Plywood & HPL Anti-Rayap',
    description:
      'Plywood grade A dan HPL berlapis tahan lembap, goresan, serta serangan rayap. Tampilan tetap rapi bertahun-tahun.',
  },
  {
    icon: Ruler,
    title: 'Desain Presisi Sesuai Ruang',
    description:
      'Kami survey langsung ke lokasi dan membuat gambar kerja. Setiap sentimeter dihitung agar ruang terpakai maksimal.',
  },
  {
    icon: Receipt,
    title: 'Transparansi Harga',
    description:
      'Rincian biaya bahan, jasa, dan pemasangan kami tulis jelas sejak awal. Tanpa biaya tersembunyi di akhir proyek.',
  },
  {
    icon: ShieldCheck,
    title: 'Garansi Resmi',
    description:
      'Garansi konstruksi 1 tahun untuk engsel, rel, dan sambungan. Tim kami siap membantu jika ada kendala setelah pemasangan.',
  },
];

export default function Solutions() {
  return (
    <section id="solusi" className="scroll-mt-20 bg-forest-900 py-20 sm:py-24 text-white md:py-32 w-full max-w-full overflow-hidden">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          dark
          eyebrow="Solusi Kami"
          title={
            <>
              Furnitur yang dibuat untuk{' '}
              <span className="text-wood-300">rumah Anda</span>
            </>
          }
          description="Setiap masalah di atas kami jawab dengan standar kerja yang bisa Anda periksa sendiri."
        />

        <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {solutions.map(({ icon: Icon, title, description }) => (
            <article
              key={title}
              className="flex flex-col rounded-3xl border border-white/10 bg-white/5 p-7 transition-all duration-300 hover:-translate-y-1 hover:bg-white/10"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-wood-500/20 text-wood-200">
                <Icon className="h-6 w-6" aria-hidden="true" />
              </div>
              <h3 className="mt-6 text-lg font-bold leading-snug text-white">{title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-forest-100/90">{description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
