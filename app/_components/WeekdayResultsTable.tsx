import Link from 'next/link';
import type { DrawEntry, PrizeCode } from '@/lib/db';
import type { ProvinceInfo } from '@/lib/provinces';

const PRIZE_ROWS: readonly { code: PrizeCode; label: string }[] = [
  { code: 'G8', label: 'Giải 8' },
  { code: 'G7', label: 'Giải 7' },
  { code: 'G6', label: 'Giải 6' },
  { code: 'G5', label: 'Giải 5' },
  { code: 'G4', label: 'Giải 4' },
  { code: 'G3', label: 'Giải 3' },
  { code: 'G2', label: 'Giải 2' },
  { code: 'G1', label: 'Giải 1' },
  { code: 'DB', label: 'Đặc Biệt' },
];

interface WeekdayResultsTableProps {
  date: string;
  provinces: readonly ProvinceInfo[];
  entriesByProvince: ReadonlyMap<string, readonly DrawEntry[]>;
}

function getPrizeNumbers(
  entries: readonly DrawEntry[] | undefined,
  prize: PrizeCode,
): string[] {
  if (!entries) return [];
  return entries
    .filter((entry) => entry.prize === prize)
    .sort((a, b) => a.position - b.position)
    .map((entry) => entry.number.trim());
}

export function WeekdayResultsTable({
  date,
  provinces,
  entriesByProvince,
}: WeekdayResultsTableProps) {
  return (
    <section
      aria-labelledby="results-table-heading"
      className="rounded-lg border border-slate-200 bg-white"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-200 px-4 py-3.5 sm:px-6">
        <h2
          id="results-table-heading"
          className="text-base font-semibold tracking-tight text-slate-950 sm:text-lg"
        >
          Bảng kết quả mở thưởng
        </h2>
        <p className="font-mono text-xs tabular-nums text-slate-500">
          {date} · {provinces.length} đài · 18 lô/đài
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[540px] border-collapse text-center text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700 sm:text-sm">
              <th
                scope="col"
                className="w-24 border-r border-slate-200 px-3 py-3 text-left text-slate-600"
              >
                Giải
              </th>
              {provinces.map((province) => (
                <th
                  key={province.slug}
                  scope="col"
                  data-province-col={province.slug}
                  className="border-r border-slate-200 px-3 py-3 last:border-r-0"
                >
                  <Link
                    href={`/${province.slug}`}
                    className="whitespace-nowrap font-semibold text-slate-950 transition-colors hover:text-teal-700 hover:underline"
                  >
                    {province.name}
                  </Link>
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-200">
            {PRIZE_ROWS.map(({ code, label }) => {
              const isSpecial = code === 'DB';
              const isEighth = code === 'G8';
              return (
                <tr
                  key={code}
                  data-prize-row={code}
                  className={isSpecial ? 'bg-slate-50/70' : 'hover:bg-slate-50/50'}
                >
                  <th
                    scope="row"
                    className={`border-r border-slate-200 px-3 py-3 text-left text-xs font-semibold whitespace-nowrap sm:text-sm ${
                      isSpecial ? 'text-red-700' : 'text-slate-600'
                    }`}
                  >
                    {label}
                  </th>
                  {provinces.map((province) => {
                    const numbers = getPrizeNumbers(
                      entriesByProvince.get(province.name),
                      code,
                    );
                    return (
                      <td
                        key={`${code}-${province.slug}`}
                        data-prize-cell={`${code}:${province.slug}`}
                        className="border-r border-slate-200 px-2.5 py-2.5 align-middle last:border-r-0 sm:px-3 sm:py-3"
                      >
                        {numbers.length === 0 ? (
                          <span className="font-mono text-xs text-slate-400">
                            —
                          </span>
                        ) : (
                          <div className="flex flex-col items-center gap-1">
                            {numbers.map((num, idx) => (
                              <span
                                key={`${code}-${province.slug}-${idx}`}
                                className={`font-mono tabular-nums tracking-wide ${
                                  isSpecial
                                    ? 'text-base font-bold text-red-700 sm:text-lg'
                                    : isEighth
                                      ? 'text-base font-bold text-teal-800'
                                      : 'text-sm font-medium text-slate-900 sm:text-base'
                                }`}
                              >
                                {num}
                              </span>
                            ))}
                          </div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
