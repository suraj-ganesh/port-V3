import type { Metadata, Viewport } from 'next';
import { Bebas_Neue, DM_Sans, IBM_Plex_Mono } from 'next/font/google';
import './globals.css';

const display = Bebas_Neue({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
});

const body = DM_Sans({
  subsets: ['latin'],
  variable: '--font-body',
  display: 'swap',
});

const mono = IBM_Plex_Mono({
  weight: ['400', '500'],
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://surajganesh.com.np'),
  title: 'Suraj Ganesh — Video Editor & Motion Designer',
  description:
    'Video editor based in Jhapa, Nepal. Editing, color grading, motion graphics, and sound for brands and digital media.',
  icons: { icon: '/icon.png', apple: '/icon.png' },
  openGraph: {
    title: 'Suraj Ganesh — Video Editor & Motion Designer',
    description:
      'Video editor based in Jhapa, Nepal. Editing, color grading, motion graphics, and sound for brands and digital media.',
    url: 'https://surajganesh.com.np',
    siteName: 'Suraj Ganesh',
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Suraj Ganesh — Video Editor & Motion Designer',
    description:
      'Video editor based in Jhapa, Nepal. Editing, color grading, motion graphics, and sound for brands and digital media.',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0c0c0b',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
