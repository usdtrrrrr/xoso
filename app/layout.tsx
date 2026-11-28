import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin', 'vietnamese'],
  variable: '--font-inter',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
});

export const metadata: Metadata = {
  title: 'XSMN Stats',
  description:
    'Southern Vietnam Lottery (XSMN) draw storage, incremental scraper architecture, and statistics project scaffold.',
  openGraph: {
    title: 'XSMN Stats',
    description:
      'Southern Vietnam Lottery (XSMN) draw storage, incremental scraper architecture, and statistics project scaffold.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'XSMN Stats',
    description:
      'Southern Vietnam Lottery (XSMN) draw storage, incremental scraper architecture, and statistics project scaffold.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <body
        suppressHydrationWarning
        className="min-h-screen bg-stone-50 font-sans text-stone-900 antialiased"
      >
        {children}
      </body>
    </html>
  );
}
