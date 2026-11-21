import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import SectionHeading from '@/components/landing/SectionHeading';

const faqs = [
  {
    question: 'Berapa lama proses pengerjaannya?',
    answer:
      'Umumnya 14 sampai 30 hari kerja setelah desain disetujui, tergantung tingkat kerumitan dan ukuran pekerjaan. Jadwal pasti kami sepakati sejak awal dan kami kabari setiap tahap pengerjaan.',
  },
  {
    question: 'Bagaimana sistem pembayarannya?',
    answer:
      'Pembayaran dilakukan dua tahap. DP 50 persen setelah desain disetujui, dan pelunasan 50 persen setelah furnitur terpasang dan Anda puas. Tersedia transfer bank dan QRIS.',
  },
  {
    question: 'Apakah melayani pengiriman dan pemasangan di luar kota?',
    answer:
      'Kami melayani Tegal dan sekitarnya dengan gratis ongkir. Untuk area di luar jangkauan, silakan hubungi kami lewat WhatsApp agar biaya dan jadwalnya bisa dihitung bersama.',
  },
  {
    question: 'Bagaimana dengan garansi?',
    answer:
      'Setiap pekerjaan dilengkapi garansi konstruksi yang mencakup engsel, rel, dan sambungan. Garansi bahan HPL dan plywood mengikuti ketentuan pabrikan, yang akan kami sampaikan secara tertulis.',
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
            title="Pertanyaan yang sering diajukan"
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
