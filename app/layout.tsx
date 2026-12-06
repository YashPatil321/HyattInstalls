import type { Metadata, Viewport } from 'next';
import { GeistSans } from 'geist/font/sans';
import { GeistMono } from 'geist/font/mono';
import '@fontsource/instrument-serif/latin-400.css';
import '@fontsource/instrument-serif/latin-400-italic.css';
import './globals.css';
import { BUSINESS } from '@/lib/catalog';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title: { default: `${BUSINESS.name} — Kitchen, Cabinet & Bathroom Installation`, template: `%s · ${BUSINESS.name}` },
  description:
    'Kitchen and cabinet installation, floating shelves, vanities, entertainment centers, tile and full bathroom renovations. Install partner for SolidHauz custom cabinetry.',
  openGraph: { siteName: BUSINESS.name, type: 'website' },
  icons: { icon: '/icon.svg' },
};

export const viewport: Viewport = { themeColor: '#faf9f7' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body className="font-sans">{children}</body>
    </html>
  );
}
