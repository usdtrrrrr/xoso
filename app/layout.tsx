import type { Metadata } from 'next';
import { JetBrains_Mono, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-mono',
});

export const metadata: Metadata = {
  title: 'XSMN Thống Kê — Tần suất Loto & Lô Gan 21 Đài Miền Nam',
  description:
    'Thống kê tần suất loto 00-99 theo bản đồ nhiệt 10x10 và bảng top 20 lô gan cho toàn bộ 21 đài Xổ số Kiến thiết Miền Nam (XSMN).',
  openGraph: {
    title: 'XSMN Thống Kê — Tần suất Loto & Lô Gan 21 Đài Miền Nam',
    description:
      'Thống kê tần suất loto 00-99 theo bản đồ nhiệt 10x10 và bảng top 20 lô gan cho toàn bộ 21 đài XSMN.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'XSMN Thống Kê — Tần suất Loto & Lô Gan 21 Đài Miền Nam',
    description:
      'Thống kê tần suất loto 00-99 theo bản đồ nhiệt 10x10 và bảng top 20 lô gan cho toàn bộ 21 đài XSMN.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="vi"
      className={`${plusJakartaSans.variable} ${jetbrainsMono.variable}`}
    >
      <body
        suppressHydrationWarning
        className={`${plusJakartaSans.className} min-h-screen bg-slate-50 text-slate-900 antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
