import { businessConfig } from './src/lib/businessConfig.js';

const business = businessConfig;
export const siteOrigin = new URL(business.websiteUrl).origin;
const siteName = business.name;
const image = new URL(business.imagePath, siteOrigin).href;

function renderBusinessSchema() {
  const { dayOfWeek, opens, closes } = business.openingHours;
  const { wardrobe, studio } = business.offers;
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'HomeAndConstructionBusiness',
    '@id': business.websiteUrl,
    name: siteName,
    url: business.websiteUrl,
    logo: new URL(business.logoPath, siteOrigin).href,
    image,
    description: publicPages['/'].description,
    telephone: business.phoneNumber,
    email: business.email,
    address: { '@type': 'PostalAddress', ...business.address },
    priceRange: `${wardrobe.minPrice} - ${studio.maxPrice}`,
    areaServed: business.serviceAreas,
    openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek, opens, closes }],
    sameAs: [business.instagramUrl, business.mapsUrl],
    hasMap: business.mapsUrl,
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Layanan Custom Furniture',
      itemListElement: Object.values(business.offers).map(({ name, description }) => ({
        '@type': 'Offer',
        itemOffered: { '@type': 'Service', name, description },
      })),
    },
  };

  return `<script type="application/ld+json">${JSON.stringify(schema).replaceAll('<', '\\u003c')}</script>`;
}

export const publicPages = {
  '/': {
    title: `Kitchen Set & Furnitur Custom di Tegal | ${siteName}`,
    description: `${siteName} membuat kitchen set, lemari pakaian, dan furnitur custom di Tegal dan sekitarnya. Konsultasikan kebutuhan ruang Anda dan jadwalkan survei gratis.`,
  },
  '/katalog/': {
    title: `Katalog Kitchen Set & Furnitur Custom | ${siteName}`,
    description: `Lihat contoh kitchen set, lemari, dan furnitur custom hasil pengerjaan ${siteName}. Telusuri katalog berdasarkan kategori atau kata kunci.`,
  },
  '/about/': {
    title: `Tentang ${siteName} | Furnitur Custom Tegal`,
    description: `Kenali ${siteName} di Kabupaten Tegal dan proses pembuatan furnitur custom, dari konsultasi dan desain 3D hingga produksi dan pemasangan.`,
  },
  '/contact/': {
    title: `Kontak & Konsultasi Interior Tegal | ${siteName}`,
    description: `Hubungi ${siteName} lewat WhatsApp atau email untuk konsultasi kitchen set dan furnitur custom serta jadwal survei gratis di Tegal dan sekitarnya.`,
  },
};

function escapeHtml(value) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

/** @param {string} pathname */
export function renderSeo(pathname) {
  if (!Object.hasOwn(publicPages, pathname)) throw new Error(`Missing SEO metadata for ${pathname}`);
  const { title, description } = publicPages[pathname];
  const url = siteOrigin + pathname;
  const meta = (attribute, key, value) => `<meta ${attribute}="${key}" content="${escapeHtml(value)}" />`;

  return [
    `<title>${escapeHtml(title)}</title>`,
    meta('name', 'description', description),
    meta('name', 'robots', 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'),
    `<link rel="canonical" href="${url}" />`,
    ...Object.entries({
      type: 'website',
      site_name: siteName,
      locale: 'id_ID',
      url,
      title,
      description,
      image,
      'image:type': 'image/jpeg',
      'image:width': '1200',
      'image:height': '630',
      'image:alt': `Contoh pengerjaan interior ${siteName}`,
    }).map(([key, value]) => meta('property', `og:${key}`, value)),
    ...Object.entries({
      card: 'summary_large_image',
      title,
      description,
      image,
      'image:alt': `Contoh pengerjaan interior ${siteName}`,
    }).map(([key, value]) => meta('name', `twitter:${key}`, value)),
    ...(pathname === '/' ? [renderBusinessSchema()] : []),
  ].join('\n    ');
}
