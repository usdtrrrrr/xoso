// app/sitemap.ts — Dynamic XML sitemap listing home, 21 provinces, 7 weekday pages, and ticket checker (30 URLs)
import type { MetadataRoute } from 'next';
import { getAllProvinces, getWeekdayGroups } from '@/lib/provinces';
import { getSiteUrlString } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getSiteUrlString();

  const homeEntry: MetadataRoute.Sitemap[number] = {
    url: `${baseUrl}/`,
    changeFrequency: 'daily',
    priority: 1,
  };

  const provinceEntries: MetadataRoute.Sitemap = getAllProvinces().map(
    (province) => ({
      url: `${baseUrl}/${province.slug}`,
      changeFrequency: 'daily',
      priority: 0.8,
    }),
  );

  const weekdayEntries: MetadataRoute.Sitemap = getWeekdayGroups().map(
    (group) => ({
      url: `${baseUrl}/ket-qua/${group.slug}`,
      changeFrequency: 'daily',
      priority: 0.8,
    }),
  );

  const ticketEntry: MetadataRoute.Sitemap[number] = {
    url: `${baseUrl}/do-ve-so`,
    changeFrequency: 'daily',
    priority: 0.9,
  };

  return [homeEntry, ...provinceEntries, ...weekdayEntries, ticketEntry];
}
