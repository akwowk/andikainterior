export const siteConfig = {
  name: 'Andika Interior',
  city: 'Tegal, Jawa Tengah',
  address: 'Jl. H. Mansyur, Pekauman Kulon, Kecamatan Dukuhturi, Kabupaten Tegal, Jawa Tengah, 52192',
  whatsappNumber: '6285939494524',
  email: 'admin@andikainterior.com',
  instagramUrl: 'https://instagram.com/interiors_furniture_multiplek',
  tiktokUrl: 'https://tiktok.com/@muhammadsodikin9211',
};

export const navLinks = [
  { label: 'Beranda', href: '/' },
  { label: 'Katalog', href: '/katalog/' },
  { label: 'Tentang', href: '/about/' },
  { label: 'Kontak', href: '/contact/' },
];

export function buildWhatsappUrl(message: string) {
  return `https://wa.me/${siteConfig.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export const consultationWhatsappUrl = buildWhatsappUrl(
  'Halo Andika Interior, saya ingin konsultasi & survey gratis.'
);
