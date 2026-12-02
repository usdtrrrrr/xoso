// app/robots.ts — Dynamic robots.txt allowing all crawlers and linking to sitemap.xml
import type { MetadataRoute } from 'next';
import { getSiteUrlString } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = getSiteUrlString();

  return {
    rules: {
      userAgent: '*',
      allow: '/',
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
