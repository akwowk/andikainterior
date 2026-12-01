import FinalCta from './FinalCta';

export default function AboutPage() {
  return (
    <main>
      <section className="bg-stone-50 pb-16 pt-32 sm:pb-24 sm:pt-40">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 md:grid-cols-2 lg:px-8">
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight text-forest-900 sm:text-5xl">
              Tentang Andika Interior
            </h1>
            <p className="mt-6 text-lg leading-relaxed">
              Berbasis di Kabupaten Tegal, Andika Interior membuat kitchen set, lemari pakaian,
              dan furnitur custom yang disesuaikan dengan ukuran ruang, kebutuhan, dan anggaran Anda.
            </p>
            <p className="mt-4 leading-relaxed">
              Kami melayani Tegal, Brebes, Pemalang, dan sekitarnya. Proyek dimulai dengan konsultasi
              dan survei, dilanjutkan dengan desain 3D, pemilihan material, produksi, dan pemasangan.
            </p>
            <a href="/katalog/" className="mt-8 inline-flex rounded-full bg-forest-700 px-6 py-3 text-sm font-bold text-white hover:bg-forest-800">
              Lihat katalog furnitur
            </a>
          </div>
          <img
            src="/images/img2.webp"
            alt="Contoh pengerjaan interior Andika Interior"
            className="aspect-[4/3] w-full rounded-3xl object-cover shadow-md"
          />
        </div>
      </section>
      <FinalCta />
    </main>
  );
}
