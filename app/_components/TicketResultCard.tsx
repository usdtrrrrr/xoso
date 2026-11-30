// app/_components/TicketResultCard.tsx — Displays ticket check error, matched prizes, or non-winner state
import type { PrizeCode } from '@/lib/db';
import type { TicketCheckResult } from '@/lib/ticket';

export type TicketOutcome =
  | { kind: 'idle' }
  | { kind: 'error'; message: string }
  | {
      kind: 'checked';
      provinceName: string;
      date: string;
      weekdayLabel: string;
      result: TicketCheckResult;
    };

interface TicketResultCardProps {
  outcome: TicketOutcome;
}

const PRIZE_LABELS: Readonly<Record<PrizeCode, string>> = {
  DB: 'Giải Đặc Biệt',
  G1: 'Giải Nhất',
  G2: 'Giải Nhì',
  G3: 'Giải Ba',
  G4: 'Giải Tư',
  G5: 'Giải Năm',
  G6: 'Giải Sáu',
  G7: 'Giải Bảy',
  G8: 'Giải Tám',
};

function formatViDate(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function TicketResultCard({ outcome }: TicketResultCardProps) {
  if (outcome.kind === 'idle') {
    return null;
  }

  if (outcome.kind === 'error') {
    return (
      <section
        role="alert"
        data-ticket-result="error"
        className="rounded-lg border border-primary-line bg-primary-soft px-4 py-4 text-sm text-primary-deep sm:px-6"
      >
        <p className="font-semibold">Không thể dò vé số</p>
        <p className="mt-1 leading-relaxed" data-ticket-message="true">
          {outcome.message}
        </p>
      </section>
    );
  }

  const { provinceName, date, weekdayLabel, result } = outcome;
  const dateVi = formatViDate(date);

  if (!result.isWinner) {
    return (
      <section
        role="status"
        data-ticket-result="no-match"
        className="rounded-lg border border-line bg-surface px-4 py-5 sm:px-6"
      >
        <p
          className="text-base font-semibold text-ink"
          data-ticket-message="true"
        >
          Vé{' '}
          <span className="font-mono tabular-nums text-primary">
            {result.ticket}
          </span>{' '}
          chưa trúng các giải chính của đài {provinceName} ({weekdayLabel},{' '}
          {dateVi}).
        </p>
        <p className="mt-1.5 text-xs text-ink-muted sm:text-sm">
          Đã đối chiếu đủ{' '}
          <span className="font-mono tabular-nums">{result.rowsChecked}</span>{' '}
          lô giải chính từ Giải 8 đến Giải Đặc Biệt.
        </p>
      </section>
    );
  }

  const hasSpecial = result.matches.some((match) => match.prize === 'DB');

  return (
    <section
      role="status"
      data-ticket-result="winner"
      className="rounded-lg border border-ok-line bg-surface"
    >
      <div
        className={`border-b px-4 py-4 sm:px-6 ${
          hasSpecial
            ? 'border-gold-line bg-gold-soft text-gold-ink'
            : 'border-ok-line bg-ok-soft text-ok-ink'
        }`}
      >
        <p className="text-base font-bold sm:text-lg" data-ticket-message="true">
          Chúc mừng! Vé{' '}
          <span className="font-mono tabular-nums">{result.ticket}</span> trúng{' '}
          {result.matches.length} giải — đài {provinceName} ({weekdayLabel},{' '}
          {dateVi}):{' '}
          {result.matches.map((m) => PRIZE_LABELS[m.prize]).join(', ')}.
        </p>
      </div>

      <div className="overflow-x-auto px-4 py-4 sm:px-6">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-line text-xs font-semibold text-ink-secondary">
              <th scope="col" className="py-2 pr-3">Hạng giải</th>
              <th scope="col" className="px-3 py-2">Số mở thưởng</th>
              <th scope="col" className="px-3 py-2 text-right">Số chữ số đối chiếu</th>
              <th scope="col" className="py-2 pl-3 text-right">Chuỗi trùng khớp</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line-subtle">
            {result.matches.map((match) => {
              const isDb = match.prize === 'DB';
              return (
                <tr
                  key={`${match.prize}-${match.position}`}
                  data-matched-prize={match.prize}
                  className={isDb ? 'bg-gold-soft' : ''}
                >
                  <td
                    className={`py-2.5 pr-3 font-semibold ${
                      isDb ? 'text-gold-ink' : 'text-ink'
                    }`}
                  >
                    {PRIZE_LABELS[match.prize]} ({match.prize})
                  </td>
                  <td className="px-3 py-2.5 font-mono text-base font-bold tabular-nums text-primary">
                    {match.winningNumber}
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums text-ink-secondary sm:text-sm">
                    {match.digitsCompared} số cuối
                  </td>
                  <td className="py-2.5 pl-3 text-right font-mono text-sm font-semibold tabular-nums text-ink">
                    {match.matchedDigits}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
