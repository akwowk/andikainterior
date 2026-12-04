import { MapPin } from 'lucide-react';
import FinalCta from './FinalCta';
import { siteConfig } from '@/lib/siteConfig';

export default function AboutPage() {
  return (
    <main>
      <section className="bg-stone-50 pb-16 pt-32 sm:pb-24 sm:pt-40">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 md:grid-cols-2 lg:px-8">
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight text-forest-900 sm:text-5xl">
              Tentang {siteConfig.name}
            </h1>
            <p className="mt-6 text-lg leading-relaxed">
              {siteConfig.name} adalah workshop pembuatan furnitur di {siteConfig.locality}.
              Kami membuat kitchen set, lemari pakaian custom, dan furnitur lain sesuai ukuran ruang dan kebutuhan penyimpanan.
              Wilayah layanan kami mencakup {siteConfig.serviceArea}.
            </p>
            <h2 className="mt-6 text-xl font-bold text-forest-900">Proses Pembuatan Furnitur Custom</h2>
            <p className="mt-2 leading-relaxed">
              Kami mulai dengan konsultasi dan pengukuran, lalu membahas desain 3D, bahan, serta
              rincian biaya. Setelah desain disetujui, furnitur diproduksi di workshop dan dipasang di lokasi.
            </p>
            <p className="mt-6 leading-relaxed">Alamat workshop: {siteConfig.address}.</p>
            <a
              href={siteConfig.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-11 w-fit items-center gap-2 font-bold text-forest-700 underline underline-offset-4"
            >
              <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
              Lihat Workshop di Google Maps
            </a>
            <a href="/katalog/" className="mt-8 inline-flex rounded-full bg-forest-700 px-6 py-3 text-sm font-bold text-white hover:bg-forest-800">
              Lihat katalog furnitur
            </a>
          </div>
          <img
            src="/images/img2.webp"
            alt="Kamar tidur dengan lemari putih di kedua sisi dan panel motif marmer di belakang ranjang"
            width={3264}
            height={2448}
            loading="eager"
            className="aspect-[4/3] w-full rounded-3xl object-cover shadow-md"
          />
        </div>
      </section>
      <FinalCta />
    </main>
  );
}
