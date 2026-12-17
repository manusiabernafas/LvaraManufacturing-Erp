import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: 'LvaraERPmanufacturing',
    short_name: 'LvaraERP',
    description:
      'Aplikasi ERP Manufaktur & Produksi offline-first dengan AI Work Order, Analitik OEE, dan Export Laporan Kustom.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    theme_color: '#B45309',
    background_color: '#F8F7F4',
    icons: [
      {
        src: '/pwa-192x192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/pwa-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/pwa-maskable-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };
}
