import type { Metadata, Viewport } from 'next';
import { Pixelify_Sans, Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const pixelifySans = Pixelify_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-pixelify',
  display: 'swap',
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jakarta',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-jetbrains',
  display: 'swap',
});

export const viewport: Viewport = {
  themeColor: '#B45309',
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  title: 'LvaraERPmanufacturing — ERP Manufaktur & Produksi Presisi',
  description:
    'Aplikasi web ERP Manufaktur & Produksi berbasis PWA dengan AI Work Order Assistant, Analitik OEE mendalam, dan Export PDF/Excel berkop surat kustom.',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'LvaraERP',
  },
  icons: {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' },
    ],
    apple: '/apple-touch-icon.png',
  },
  openGraph: {
    title: 'LvaraERPmanufacturing — ERP Manufaktur & Produksi Presisi',
    description:
      'Aplikasi web ERP Manufaktur & Produksi berbasis PWA dengan AI Work Order Assistant, Analitik OEE mendalam, dan Export PDF/Excel berkop surat kustom.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'LvaraERPmanufacturing — ERP Manufaktur & Produksi Presisi',
    description:
      'Aplikasi web ERP Manufaktur & Produksi berbasis PWA dengan AI Work Order Assistant, Analitik OEE mendalam, dan Export PDF/Excel berkop surat kustom.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="id"
      className={`${pixelifySans.variable} ${plusJakartaSans.variable} ${jetbrainsMono.variable}`}
    >
      <body suppressHydrationWarning className="min-h-screen antialiased bg-hero-grid text-[#1C1917]">
        {children}
      </body>
    </html>
  );
}
