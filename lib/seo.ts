// lib/seo.ts — Shared SEO helpers: SITE_URL metadataBase resolution, canonical URLs, and Open Graph basics
import type { Metadata } from 'next';

export const SITE_NAME = 'XSMN Thống Kê';
export const DEFAULT_SITE_URL = 'http://localhost:3000';

export const DEFAULT_SITE_TITLE =
  'XSMN Thống Kê — Kết quả hôm nay & Thống kê 21 đài Miền Nam';
export const DEFAULT_SITE_DESCRIPTION =
  'Cập nhật kết quả xổ số Miền Nam hôm nay, bản đồ nhiệt tần suất loto 00–99, thống kê Giải Đặc Biệt, top 20 lô gan và dò vé số 21 đài XSMN.';

export interface PageMetadataInput {
  title: string;
  description: string;
  canonicalPath: string;
}

export function getSiteUrl(): URL {
  const raw = process.env.SITE_URL?.trim();
  if (!raw) {
    return new URL(DEFAULT_SITE_URL);
  }
  const withScheme = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  try {
    return new URL(withScheme);
  } catch {
    return new URL(DEFAULT_SITE_URL);
  }
}

export function getSiteUrlString(): string {
  return getSiteUrl().origin;
}

export function buildPageMetadata({
  title,
  description,
  canonicalPath,
}: PageMetadataInput): Metadata {
  const cleanPath = canonicalPath.startsWith('/')
    ? canonicalPath
    : `/${canonicalPath}`;

  return {
    metadataBase: getSiteUrl(),
    title,
    description,
    alternates: {
      canonical: cleanPath,
    },
    openGraph: {
      type: 'website',
      locale: 'vi_VN',
      siteName: SITE_NAME,
      title,
      description,
      url: cleanPath,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
  };
}
