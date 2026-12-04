import { businessConfig } from './businessConfig.js';

const { address, openingHours, serviceAreas } = businessConfig;
const { streetAddress, addressLocality, addressRegion, postalCode } = address;
const { dayLabel, opens, closes, timeZoneLabel } = openingHours;

export const siteConfig = {
  ...businessConfig,
  address: [streetAddress, addressLocality, addressRegion, postalCode].join(', '),
  locality: addressLocality,
  serviceArea: `${serviceAreas.join(', ')}, dan sekitarnya`,
  workshopHours: `${dayLabel}, ${opens.replace(':', '.')}–${closes.replace(':', '.')} ${timeZoneLabel}`,
};

export const navLinks = [
  { label: 'Beranda', href: '/' },
  { label: 'Katalog', href: '/katalog/' },
  { label: 'Tentang', href: '/about/' },
  { label: 'Kontak', href: '/contact/' },
];

export function buildWhatsappUrl(message: string) {
  return `https://wa.me/${siteConfig.whatsappNumber.slice(1)}?text=${encodeURIComponent(message)}`;
}

export const consultationWhatsappUrl = buildWhatsappUrl(
  `Halo ${siteConfig.name}, saya ingin konsultasi dan menjadwalkan survei gratis untuk furnitur custom.`
);
