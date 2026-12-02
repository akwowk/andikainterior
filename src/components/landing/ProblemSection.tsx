import { AlertTriangle, PackageX, Sofa, Wind } from 'lucide-react';
import SectionHeading from '@/components/landing/SectionHeading';

const problems = [
  {
    icon: PackageX,
    title: 'Ukuran furnitur dan ruang',
    description:
      'Ukur ceruk dan sudut ruangan. Sisakan ruang agar pintu lemari dan laci dapat dibuka sepenuhnya.',
  },
  {
    icon: Wind,
    title: 'Material sesuai pemakaian',
    description:
      'Pertimbangkan paparan air dan panas di dapur, serta kemudahan membersihkan permukaan yang sering dipakai.',
  },
  {
    icon: Sofa,
    title: 'Penyimpanan untuk ruang terbatas',
    description:
      'Tentukan barang yang perlu disimpan sebelum memilih kombinasi laci, rak terbuka, dan kabinet.',
  },
];

export default function Problems() {
  return (
    <section className="bg-white py-20 sm:py-24 md:py-32 w-full max-w-full overflow-hidden">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Panduan Perencanaan"
          title="Yang Perlu Disiapkan Sebelum Memesan Furnitur"
          description="Siapkan ukuran awal, foto ruangan, dan daftar barang yang akan disimpan agar kebutuhan Anda lebih mudah dibahas saat konsultasi."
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
                Bahan diskusi saat konsultasi
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
