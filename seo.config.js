export const siteOrigin = 'https://andikainterior.com';
const siteName = 'Andika Interior';
const image = `${siteOrigin}/images/social-preview.jpg`;

export const publicPages = {
  '/': {
    title: 'Kitchen Set & Furnitur Custom di Tegal | Andika Interior',
    description: 'Andika Interior membuat kitchen set, lemari pakaian, dan furnitur custom di Tegal dan sekitarnya. Konsultasikan kebutuhan ruang Anda dan jadwalkan survei gratis.',
  },
  '/katalog/': {
    title: 'Katalog Kitchen Set & Furnitur Custom | Andika Interior',
    description: 'Lihat contoh kitchen set, lemari, dan furnitur custom hasil pengerjaan Andika Interior. Telusuri katalog berdasarkan kategori atau kata kunci.',
  },
  '/about/': {
    title: 'Tentang Andika Interior | Furnitur Custom Tegal',
    description: 'Kenali Andika Interior di Kabupaten Tegal dan proses pembuatan furnitur custom, dari konsultasi dan desain 3D hingga produksi dan pemasangan.',
  },
  '/contact/': {
    title: 'Kontak & Konsultasi Interior Tegal | Andika Interior',
    description: 'Hubungi Andika Interior lewat WhatsApp atau email untuk konsultasi kitchen set dan furnitur custom serta jadwal survei gratis di Tegal dan sekitarnya.',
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
      'image:alt': 'Contoh pengerjaan interior Andika Interior',
    }).map(([key, value]) => meta('property', `og:${key}`, value)),
    ...Object.entries({
      card: 'summary_large_image',
      title,
      description,
      image,
      'image:alt': 'Contoh pengerjaan interior Andika Interior',
    }).map(([key, value]) => meta('name', `twitter:${key}`, value)),
  ].join('\n    ');
}
