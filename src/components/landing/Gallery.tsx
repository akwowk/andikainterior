import SectionHeading from '@/components/landing/SectionHeading';

const projects = [
  {
    src: '/images/img4.webp',
    alt: 'Kabinet dapur berbentuk L dengan kabinet bawah bermotif kayu dan lampu di bawah kabinet atas',
    category: 'Kitchen Set',
    title: 'Kitchen Set Sudut dengan Aksen Kayu',
    width: 1200,
    height: 1600,
    wide: true,
  },
  {
    src: 'https://images.pexels.com/photos/6580380/pexels-photo-6580380.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    alt: 'Rak gelap bertingkat dan ruang gantung dengan pencahayaan hangat',
    category: 'Inspirasi Lemari',
    title: 'Walk-in Closet dengan Rak Terbuka',
    width: 940,
    height: 627,
    wide: false,
  },
  {
    src: '/images/img1%20(1).webp',
    alt: 'Panel dinding motif marmer dengan rak kaca di sisi dan kabinet rendah di bawahnya',
    category: 'Furnitur Ruang TV',
    title: 'Panel TV Motif Marmer',
    width: 3072,
    height: 4096,
    wide: false,
  },
  {
    src: '/images/img3.webp',
    alt: 'Panel tengah bermotif kayu dengan rak kaca berpencahayaan di kedua sisi',
    category: 'Furnitur Ruang TV',
    title: 'Panel TV Kayu dengan Rak Pajang',
    width: 3072,
    height: 4096,
    wide: false,
  },
  {
    src: 'https://images.pexels.com/photos/8134812/pexels-photo-8134812.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    alt: 'Lemari terbuka bernuansa kayu dengan rak, laci, dan dua tingkat gantungan',
    category: 'Inspirasi Lemari',
    title: 'Lemari Terbuka dengan Laci dan Gantungan',
    width: 940,
    height: 627,
    wide: false,
  },
  {
    src: '/images/img2.webp',
    alt: 'Kamar tidur dengan lemari putih di kedua sisi dan panel motif marmer di belakang ranjang',
    category: 'Furnitur Kamar',
    title: 'Lemari Built-in di Kamar Tidur',
    width: 3264,
    height: 2448,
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
            title="Portofolio dan Inspirasi Furnitur Custom"
            description="Lihat contoh kitchen set, panel TV, dan furnitur kamar. Foto bertanda Inspirasi Lemari membantu Anda membandingkan susunan rak, laci, dan gantungan."
          />
          <div className="flex flex-wrap shrink-0 items-center gap-4 sm:gap-6">
            <a
              href="/katalog/"
              className="text-sm font-semibold text-forest-700 transition-colors hover:text-forest-900"
            >
              Buka katalog kitchen set dan furnitur
            </a>
            <a
              href="#harga"
              className="text-sm font-semibold text-forest-700 transition-colors hover:text-forest-900"
            >
              Lihat kisaran harga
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
                width={project.width}
                height={project.height}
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
