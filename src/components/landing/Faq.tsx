import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import SectionHeading from '@/components/landing/SectionHeading';
import { siteConfig } from '@/lib/siteConfig';

const faqs = [
  {
    question: 'Berapa harga kitchen set per meter?',
    answer:
      'Harga kitchen set di halaman ini ditampilkan sebagai kisaran paket. Kisaran per meter lari yang tercantum berlaku untuk lemari dan rak custom. Untuk estimasi kitchen set, siapkan ukuran dapur dan pilihan material agar kami bisa menghitung penawarannya.',
  },
  {
    question: 'Bagaimana cara menjadwalkan konsultasi dan survei?',
    answer:
      'Hubungi kami lewat WhatsApp dan kirim lokasi, foto, serta perkiraan ukuran ruang. Kami akan membahas kebutuhan furnitur dan menjadwalkan konsultasi serta survei gratis di area layanan.',
  },
  {
    question: 'Berapa lama pengerjaan furnitur custom?',
    answer:
      'Kisaran pengerjaan adalah 14–30 hari kerja setelah desain disetujui. Jadwal disepakati sesuai ukuran dan tingkat kerumitan proyek.',
  },
  {
    question: 'Material dan finishing apa yang tersedia?',
    answer:
      'Kami menggunakan multiplek (plywood) dengan pilihan finishing HPL. Untuk paket kitchen set, pilihan permukaan meja yang tercantum adalah HPL atau granit. Bahas pilihan material saat konsultasi agar sesuai dengan pemakaian dan anggaran.',
  },
  {
    question: 'Bagaimana cara memesan furnitur custom?',
    answer:
      'Tentukan jenis furnitur, kebutuhan penyimpanan, dan kisaran anggaran. Setelah konsultasi dan pengukuran, kami menyusun desain serta rincian biaya untuk disetujui sebelum produksi.',
  },
  {
    question: 'Wilayah mana saja yang dilayani?',
    answer: `Kami melayani ${siteConfig.serviceArea}. Untuk lokasi lain, kirim alamat melalui WhatsApp agar kami dapat memeriksa jangkauan dan biaya pengiriman.`,
  },
  {
    question: 'Apakah furnitur dipasang di lokasi?',
    answer:
      'Paket kitchen set mencakup pengiriman dan pemasangan di lokasi. Diskusikan akses ke ruangan dan jadwal pemasangan agar lingkup pekerjaan jelas sebelum pemesanan.',
  },
  {
    question: 'Bagaimana sistem pembayarannya?',
    answer:
      'Pembayaran dilakukan dalam dua tahap. DP 50% dibayarkan setelah desain disetujui dan 50% sisanya dilunasi setelah pemasangan. Pembayaran tersedia melalui transfer bank dan QRIS.',
  },
  {
    question: 'Apa saja yang dicakup garansi konstruksi?',
    answer:
      'Garansi konstruksi mencakup engsel, rel, dan sambungan. Garansi bahan HPL dan plywood mengikuti ketentuan pabrikan yang disampaikan secara tertulis.',
  },
];

export default function Faq() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="scroll-mt-20 bg-white py-20 sm:py-24 md:py-32 w-full max-w-full overflow-hidden">
      <div className="mx-auto grid max-w-6xl gap-10 sm:gap-16 px-4 sm:px-6 lg:grid-cols-[1fr_1.4fr] lg:gap-24 lg:px-8">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <SectionHeading
            align="left"
            eyebrow="FAQ"
            title="Pertanyaan tentang Kitchen Set dan Furnitur Custom"
            description="Belum menemukan jawaban yang Anda cari? Tanyakan langsung kepada tim kami lewat WhatsApp."
          />
        </div>

        <div className="divide-y divide-stone-200 border-y border-stone-200">
          {faqs.map((item, index) => {
            const isOpen = openIndex === index;
            return (
              <div key={item.question}>
                <h3>
                  <button
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? null : index)}
                    aria-expanded={isOpen}
                    aria-controls={`faq-panel-${index}`}
                    id={`faq-button-${index}`}
                    className="flex w-full items-center justify-between gap-6 py-6 text-left"
                  >
                    <span
                      className={`text-lg font-bold leading-[1.3] transition-colors ${
                        isOpen ? 'text-forest-700' : 'text-forest-900'
                      }`}
                    >
                      {item.question}
                    </span>
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-all duration-300 ${
                        isOpen ? 'rotate-180 bg-forest-700 text-white' : 'bg-stone-100 text-forest-900'
                      }`}
                      aria-hidden="true"
                    >
                      <ChevronDown className="h-5 w-5" />
                    </span>
                  </button>
                </h3>
                <div
                  id={`faq-panel-${index}`}
                  role="region"
                  aria-labelledby={`faq-button-${index}`}
                  className={`grid transition-all duration-300 ease-out ${
                    isOpen ? 'grid-rows-[1fr] pb-6 opacity-100' : 'grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="max-w-2xl text-base leading-[1.5] text-stone-600">{item.answer}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
