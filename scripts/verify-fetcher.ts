import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { buildDrawKey, type DrawEntry, type PrizeCode } from '../lib/db';
import {
  formatXosoDaiPhatUrl,
  parseXsmnHtml,
  XosoDaiPhatFetcher,
} from '../lib/scraper';

const EXPECTED_PRIZES: ReadonlyArray<{
  prize: PrizeCode;
  count: number;
  digits: number;
}> = [
  { prize: 'G8', count: 1, digits: 2 },
  { prize: 'G7', count: 1, digits: 3 },
  { prize: 'G6', count: 3, digits: 4 },
  { prize: 'G5', count: 1, digits: 4 },
  { prize: 'G4', count: 7, digits: 5 },
  { prize: 'G3', count: 2, digits: 5 },
  { prize: 'G2', count: 1, digits: 5 },
  { prize: 'G1', count: 1, digits: 5 },
  { prize: 'DB', count: 1, digits: 6 },
];

function groupByProvince(entries: DrawEntry[]): Map<string, DrawEntry[]> {
  const grouped = new Map<string, DrawEntry[]>();
  for (const entry of entries) {
    const bucket = grouped.get(entry.province) ?? [];
    bucket.push(entry);
    grouped.set(entry.province, bucket);
  }
  return grouped;
}

function assertDateEntries(date: string, entries: DrawEntry[]): string[] {
  const byProvince = groupByProvince(entries);
  const provinces = Array.from(byProvince.keys());
  assert.ok(
    provinces.length >= 3,
    `${date}: expected at least 3 provinces, got ${provinces.length}`,
  );

  const uniqueKeys = new Set<string>();

  for (const [province, rows] of byProvince.entries()) {
    assert.equal(
      rows.length,
      18,
      `${date} ${province}: expected 18 rows, got ${rows.length}`,
    );

    const digitLengthsPerPrize: number[] = [];

    for (const spec of EXPECTED_PRIZES) {
      const prizeRows = rows.filter((row) => row.prize === spec.prize);
      assert.equal(
        prizeRows.length,
        spec.count,
        `${date} ${province} ${spec.prize}: expected ${spec.count} row(s), got ${prizeRows.length}`,
      );

      prizeRows.forEach((row, index) => {
        assert.equal(row.date, date);
        assert.equal(row.position, index + 1);
        assert.match(
          row.number,
          /^\d+$/,
          `${date} ${province} ${spec.prize}#${row.position}: non-digit "${row.number}"`,
        );
        assert.equal(
          row.number.length,
          spec.digits,
          `${date} ${province} ${spec.prize}#${row.position}: expected ${spec.digits} digits, got ${row.number.length} ("${row.number}")`,
        );

        const key = buildDrawKey(row);
        assert.ok(!uniqueKeys.has(key), `Duplicate composite key: ${key}`);
        uniqueKeys.add(key);
      });

      digitLengthsPerPrize.push(prizeRows[0].number.length);
    }

    assert.deepEqual(digitLengthsPerPrize, [2, 3, 4, 4, 5, 5, 5, 5, 6]);
    console.log(
      `PASS ${date} | ${province} | rows=${rows.length} | digits=[${digitLengthsPerPrize.join(',')}]`,
    );
  }

  return provinces;
}

async function main(): Promise<void> {
  const fetcher = new XosoDaiPhatFetcher();
  const candidateDates = await fetcher.fetchLatestDrawDates(5);
  assert.ok(
    candidateDates.length >= 2,
    `Expected at least 2 draw dates from index, got ${candidateDates.length}`,
  );

  const verifiedDates: Array<{ date: string; entries: DrawEntry[] }> = [];
  let fixturePath = '';

  for (const date of candidateDates) {
    if (verifiedDates.length === 2) break;

    const url = formatXosoDaiPhatUrl(date);
    const html = await fetcher.fetchDateHtml(date);
    const parsed = parseXsmnHtml(html, date);

    if (parsed.length === 0) {
      console.log(`SKIP ${date} (${url}) — draw not yet published`);
      continue;
    }

    if (!fixturePath) {
      const fixturesDir = path.join(process.cwd(), 'tests', 'fixtures');
      fs.mkdirSync(fixturesDir, { recursive: true });
      fixturePath = path.join(fixturesDir, `xsmn-${date}.html`);
      fs.writeFileSync(fixturePath, html, 'utf-8');
      console.log(
        `SAVED FIXTURE ${path.relative(process.cwd(), fixturePath)} (${html.length} bytes)`,
      );

      const fixtureEntries = parseXsmnHtml(
        fs.readFileSync(fixturePath, 'utf-8'),
        date,
      );
      assert.deepEqual(
        fixtureEntries,
        parsed,
        'Fixture re-parse diverged from live parse',
      );
      console.log(`PASS fixture offline re-parse parity (${fixtureEntries.length} rows)`);
    }

    console.log(`FETCHED ${date} (${url}) -> ${parsed.length} total rows`);
    const provinces = assertDateEntries(date, parsed);

    const viaProvinceMethod = await fetcher.fetchByProvinceAndDate(
      provinces[0],
      date,
    );
    assert.equal(viaProvinceMethod.length, 18);
    console.log(
      `PASS fetchByProvinceAndDate("${provinces[0]}", "${date}") -> 18 rows`,
    );

    verifiedDates.push({ date, entries: parsed });
  }

  assert.equal(
    verifiedDates.length,
    2,
    `Expected 2 verified draw dates, got ${verifiedDates.length}`,
  );

  console.log('\n--- SAMPLE PARSED PROVINCE PER DATE ---');
  for (const { date, entries } of verifiedDates) {
    const firstProvince = entries[0].province;
    const sampleRows = entries.filter((e) => e.province === firstProvince);
    console.log(`\nDate: ${date} | Province: ${firstProvince} (${sampleRows.length} rows)`);
    console.log(JSON.stringify(sampleRows, null, 2));
  }

  console.log('\nALL ASSERTIONS PASSED.');
}

main().catch((error: unknown) => {
  console.error('VERIFICATION FAILED:', error);
  process.exit(1);
});
