import SectionHeading from '@/components/landing/SectionHeading';

const projects = [
  {
    src: 'https://images.pexels.com/photos/6908565/pexels-photo-6908565.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    alt: 'Kitchen set kayu dengan aksen modern',
    category: 'Kitchen Set',
    title: 'Dapur Minimalis Aksen Kayu',
    wide: true,
  },
  {
    src: 'https://images.pexels.com/photos/6580380/pexels-photo-6580380.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    alt: 'Walk-in closet dengan rak kayu dan lampu ambient',
    category: 'Lemari',
    title: 'Walk-in Closet Lapang',
    wide: false,
  },
  {
    src: 'https://images.pexels.com/photos/7195739/pexels-photo-7195739.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    alt: 'Meja makan kayu di ruang dapur modern',
    category: 'Furnitur Studio',
    title: 'Ruang Makan Hangat',
    wide: false,
  },
  {
    src: 'https://images.pexels.com/photos/8134812/pexels-photo-8134812.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    alt: 'Lemari pakaian kayu bergaya minimalis',
    category: 'Lemari',
    title: 'Lemari Rak Terbuka',
    wide: false,
  },
  {
    src: 'https://images.pexels.com/photos/6580406/pexels-photo-6580406.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    alt: 'Walk-in closet mewah dengan pencahayaan modern',
    category: 'Walk-in Closet',
    title: 'Ruang Ganti Mewah',
    wide: false,
  },
  {
    src: 'https://images.pexels.com/photos/11701120/pexels-photo-11701120.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    alt: 'Walk-in closet dengan rak kayu dan lampu LED',
    category: 'Walk-in Closet',
    title: 'Closet Lampu LED',
    wide: true,
  },
];

export default function Gallery() {
  return (
    <section id="portofolio" className="scroll-mt-20 bg-stone-50 py-20 sm:py-24 md:py-32 w-full max-w-full overflow-hidden">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            align="left"
            eyebrow="Portofolio"
            title="Hasil karya yang sudah berdiri di rumah pelanggan"
            description="Setiap proyek dikerjakan dengan detail yang sama, dari kitchen set kecil hingga satu rumah penuh."
          />
          <div className="flex flex-wrap shrink-0 items-center gap-4 sm:gap-6">
            <a
              href="#/katalog"
              className="text-sm font-semibold text-forest-700 transition-colors hover:text-forest-900"
            >
              Buka katalog lengkap
            </a>
            <a
              href="#harga"
              className="text-sm font-semibold text-forest-700 transition-colors hover:text-forest-900"
            >
              Lihat paket harga
            </a>
          </div>
        </div>

        <div className="mt-16 grid gap-4 sm:grid-cols-2 md:gap-6 lg:grid-cols-3">
          {projects.map((project) => (
            <figure
              key={project.src}
              className={`group relative overflow-hidden rounded-3xl bg-stone-200 ${
                project.wide ? 'sm:col-span-2' : ''
              }`}
            >
              <img
                src={project.src}
                alt={project.alt}
                loading="lazy"
                decoding="async"
                className={`w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 ${
                  project.wide ? 'aspect-[16/9]' : 'aspect-[4/3]'
                }`}
              />
              <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-forest-900/85 via-forest-900/40 to-transparent p-6 pt-16 text-white">
                <span className="inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur-sm">
                  {project.category}
                </span>
                <p className="mt-2 text-lg font-bold">{project.title}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
