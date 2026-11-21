export const siteConfig = {
  name: 'Andika Interior',
  city: 'Tegal, Jawa Tengah',
  address: 'Jl. H. Mansyur, Pekauman Kulon, Kecamatan Dukuhturi, Kabupeten Tegal, Jawa tengah, 52192',
  whatsappNumber: '6285939494524',
  email: 'admin@andikainterior.my.id',
  instagramUrl: 'https://instagram.com/interiors_furniture_multiplek',
  tiktokUrl: 'https://tiktok.com/@muhammadsodikin9211',
};

export const navLinks = [
  { label: 'Solusi', href: '#solusi' },
  { label: 'Portofolio', href: '#portofolio' },
  { label: 'Katalog', href: '#/katalog' },
  { label: 'Harga', href: '#harga' },
  { label: 'FAQ', href: '#faq' },
];

export function buildWhatsappUrl(message: string) {
  return `https://wa.me/${siteConfig.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export const consultationWhatsappUrl = buildWhatsappUrl(
  'Halo Andika Interior, saya ingin konsultasi & survey gratis.'
);
