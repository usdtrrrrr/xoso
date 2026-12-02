// scripts/verify-seo.ts — Tests SITE_URL helpers, sitemap/robots counts, and the 3 ticket-checker clock cases
import assert from 'node:assert/strict';
import robots from '../app/robots';
import sitemap from '../app/sitemap';
import { buildPageMetadata, DEFAULT_SITE_URL, getSiteUrlString } from '../lib/seo';
import { checkFutureDrawDate, resolveEmptyDrawMessage } from '../lib/ticket';

function main(): void {
  const prevSiteUrl = process.env.SITE_URL;

  try {
    console.log('=== 1. SITE_URL & METADATA HELPERS ===');
    delete process.env.SITE_URL;
    assert.equal(getSiteUrlString(), DEFAULT_SITE_URL);
    console.log(`  [unset SITE_URL] fallback=${getSiteUrlString()}`);

    process.env.SITE_URL = 'https://xsmn-stats.example.com/';
    assert.equal(getSiteUrlString(), 'https://xsmn-stats.example.com');
    const meta = buildPageMetadata({
      title: 'Thống kê XSMN TP.HCM',
      description: 'Mô tả XSMN TP.HCM',
      canonicalPath: '/tp-hcm',
    });
    assert.equal(meta.metadataBase?.toString(), 'https://xsmn-stats.example.com/');
    assert.equal(meta.alternates?.canonical, '/tp-hcm');
    assert.equal(meta.openGraph?.url, '/tp-hcm');
    console.log(
      `  [set SITE_URL]   metadataBase=${meta.metadataBase?.toString()} | canonical=${meta.alternates?.canonical}`,
    );

    const sitemapItems = sitemap();
    assert.equal(sitemapItems.length, 30);
    const robotsConfig = robots();
    assert.equal(
      robotsConfig.sitemap,
      'https://xsmn-stats.example.com/sitemap.xml',
    );
    console.log(
      `  [sitemap/robots] urls=${sitemapItems.length} | sitemap=${robotsConfig.sitemap}`,
    );

    console.log('\n=== 2. TICKET CHECKER CLOCK CASES (Asia/Ho_Chi_Minh) ===');

    const clockNotYet = new Date('2026-11-30T15:00:00+07:00');
    const msgNotYet = resolveEmptyDrawMessage({
      chosenDate: '2026-11-30',
      provinceName: 'TP.HCM',
      now: clockNotYet,
      lineupRows: [],
    });
    assert.ok(msgNotYet.includes('Kết quả hôm nay chưa có, thường có sau 16:35'));
    assert.ok(!msgNotYet.toLowerCase().includes('chưa có dữ liệu'));
    console.log(`  [Case 1: before draw (15:00 ICT)]     ${msgNotYet}`);

    const clockPending = new Date('2026-11-30T16:25:00+07:00');
    const msgPending = resolveEmptyDrawMessage({
      chosenDate: '2026-11-30',
      provinceName: 'TP.HCM',
      now: clockPending,
      lineupRows: [],
    });
    assert.ok(msgPending.includes('Kết quả hôm nay chưa có, thường có sau 16:35'));
    assert.ok(!msgPending.toLowerCase().includes('chưa có dữ liệu'));
    console.log(`  [Case 2: pending incomplete (16:25)]  ${msgPending}`);

    const clockPast = new Date('2026-12-01T09:00:00+07:00');
    const msgPast = resolveEmptyDrawMessage({
      chosenDate: '2026-11-30',
      provinceName: 'TP.HCM',
      now: clockPast,
      lineupRows: [],
    });
    assert.ok(msgPast.includes('Chưa có dữ liệu kết quả lưu trữ'));
    console.log(`  [Case 3: past unstored date (next d)] ${msgPast}`);

    const futureCheck = checkFutureDrawDate('2026-12-01', clockPending);
    assert.equal(futureCheck.isFuture, true);
    console.log(
      `  [Bonus: future date check]            chosen=2026-12-01 at 16:25 ICT -> isFuture=${futureCheck.isFuture}`,
    );

    console.log('\n[verify-seo] ALL ASSERTIONS PASSED.');
  } finally {
    if (prevSiteUrl === undefined) {
      delete process.env.SITE_URL;
    } else {
      process.env.SITE_URL = prevSiteUrl;
    }
  }
}

main();
