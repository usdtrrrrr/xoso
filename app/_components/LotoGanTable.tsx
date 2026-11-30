import type { LotoGanResult } from '@/lib/stats';

interface LotoGanTableProps {
  gan: LotoGanResult;
}

function formatViDate(isoDate: string | null): string {
  if (!isoDate) return 'Chưa về';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function LotoGanTable({ gan }: LotoGanTableProps) {
  const top20 = [...gan.items]
    .sort(
      (a, b) =>
        b.drawsSinceLast - a.drawsSinceLast ||
        b.longestGap - a.longestGap ||
        a.loto.localeCompare(b.loto),
    )
    .slice(0, 20);

  return (
    <section
      aria-labelledby="loto-gan-heading"
      className="rounded-lg border border-slate-200 bg-white p-4 sm:p-6"
    >
      <div className="mb-4 space-y-1">
        <h2
          id="loto-gan-heading"
          className="text-lg font-semibold tracking-tight text-slate-950"
        >
          Top 20 lô gan lâu chưa về
        </h2>
        <p className="text-xs text-slate-600 sm:text-sm">
          Tính trên toàn bộ{' '}
          <span className="font-mono tabular-nums font-medium text-slate-900">
            {gan.drawsCounted}
          </span>{' '}
          kỳ quay lịch sử đã lưu
          {gan.fromDate && gan.toDate
            ? ` (${formatViDate(gan.fromDate)} – ${formatViDate(gan.toDate)})`
            : ''}
        </p>
      </div>

      {gan.drawsCounted === 0 ? (
        <p className="rounded-md border border-slate-200 bg-slate-50 px-4 py-8 text-center text-sm text-slate-600">
          Chưa có dữ liệu lô gan cho đài này.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th scope="col" className="py-2.5 pr-3">
                  Hạng
                </th>
                <th scope="col" className="px-3 py-2.5">
                  Loto
                </th>
                <th scope="col" className="px-3 py-2.5 text-right">
                  Kỳ gan hiện tại
                </th>
                <th scope="col" className="px-3 py-2.5 text-right">
                  Gan cực đại
                </th>
                <th scope="col" className="py-2.5 pl-3 text-right">
                  Lần về gần nhất
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {top20.map((item, idx) => {
                const isAtRecord =
                  item.drawsSinceLast > 0 &&
                  item.drawsSinceLast === item.longestGap;
                return (
                  <tr
                    key={item.loto}
                    className="transition-colors hover:bg-slate-50"
                  >
                    <td className="py-2.5 pr-3 font-mono text-xs tabular-nums text-slate-500">
                      {idx + 1}
                    </td>
                    <td className="px-3 py-2.5 font-mono text-sm font-bold tabular-nums text-slate-950">
                      {item.loto}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono text-sm font-semibold tabular-nums text-teal-800">
                      {item.drawsSinceLast} kỳ
                      {isAtRecord ? (
                        <span className="ml-1.5 font-sans text-xs font-normal text-amber-700">
                          (bằng cực đại)
                        </span>
                      ) : null}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono text-sm tabular-nums text-slate-700">
                      {item.longestGap} kỳ
                    </td>
                    <td className="py-2.5 pl-3 text-right font-mono text-xs tabular-nums text-slate-600 sm:text-sm">
                      {formatViDate(item.lastSeenDate)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
