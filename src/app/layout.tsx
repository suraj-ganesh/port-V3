import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL('https://surajganesh.com.np'),
  title: 'Suraj Ganesh — Video Editor & Motion Designer',
  description:
    'Video editor based in Jhapa, Nepal. Editing, color grading, motion graphics, and sound for brands and digital media.',
  icons: {
    icon: [
      { url: '/icon.png', sizes: 'any', type: 'image/png' },
      { url: '/logo.png', sizes: '512x512', type: 'image/png' },
    ],
    shortcut: '/icon.png',
    apple: '/logo.png',
  },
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
  themeColor: '#f5f5f2',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
