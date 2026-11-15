import { AlertTriangle, PackageX, Sofa, Wind } from 'lucide-react';
import SectionHeading from '@/components/landing/SectionHeading';

const problems = [
  {
    icon: PackageX,
    title: 'Beli ready stock, ukuran tidak pas',
    description:
      'Lemari sudah dibayar, tapi ternyata tidak muat di sudut ruangan. Akhirnya harus dibongkar, dijual lagi, atau dibiarkan kosong.',
  },
  {
    icon: Wind,
    title: 'Bahan cepat rusak dan mengembang',
    description:
      'Kayu serbuk murahan mudah lembap, melengkung, dan rapuh hanya dalam hitungan bulan. Dapur dan kamar pun cepat terlihat kusam.',
  },
  {
    icon: Sofa,
    title: 'Bingung menata ruang sempit',
    description:
      'Ruang terbatas membuat laci tak terpakai, jalur gerak sempit, dan rumah terasa sesak. Anda ingin rapi, tapi tidak tahu harus mulai dari mana.',
  },
];

export default function Problems() {
  return (
    <section className="bg-white py-20 sm:py-24 md:py-32 w-full max-w-full overflow-hidden">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Masalah Anda"
          title="Pernah mengalami hal seperti ini?"
          description="Banyak rumah berakhir dengan furnitur yang tidak sesuai harapan. Berikut tiga masalah yang paling sering kami temui."
        />

        <div className="mt-16 grid gap-6 md:grid-cols-3">
          {problems.map(({ icon: Icon, title, description }) => (
            <article
              key={title}
              className="group rounded-3xl border border-stone-200 bg-stone-50 p-8 transition-all duration-300 hover:-translate-y-1 hover:border-wood-200 hover:bg-white hover:shadow-xl"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-wood-600 shadow-sm ring-1 ring-stone-200 transition-colors group-hover:bg-wood-600 group-hover:text-white">
                <Icon className="h-6 w-6" aria-hidden="true" />
              </div>
              <h3 className="mt-6 text-xl font-bold leading-[1.2] text-forest-900">{title}</h3>
              <p className="mt-3 text-base leading-[1.5] text-stone-600">{description}</p>
              <p className="mt-6 flex items-center gap-2 text-sm font-semibold text-stone-500">
                <AlertTriangle className="h-4 w-4 text-wood-500" aria-hidden="true" />
                Masalah umum pelanggan kami
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
