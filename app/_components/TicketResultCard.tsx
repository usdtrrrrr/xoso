// app/_components/TicketResultCard.tsx — Displays soft hint, error, matched prizes, or non-winner state
import type { PrizeCode } from '@/lib/db';
import type { TicketCheckResult } from '@/lib/ticket';
import {
  PRIZE_LABELS,
  TicketUncheckedNotice,
} from './TicketUncheckedNotice';

export type TicketOutcome =
  | { kind: 'idle' }
  | { kind: 'hint'; message: string }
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

function formatViDate(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

function formatCheckedRange(checkedPrizes: readonly PrizeCode[]): string {
  if (checkedPrizes.length === 0) return '';
  if (checkedPrizes.length === 1) return PRIZE_LABELS[checkedPrizes[0]];
  const first = PRIZE_LABELS[checkedPrizes[0]];
  const last = PRIZE_LABELS[checkedPrizes[checkedPrizes.length - 1]];
  return `${first} đến ${last}`;
}

export function TicketResultCard({ outcome }: TicketResultCardProps) {
  if (outcome.kind === 'idle') {
    return null;
  }

  if (outcome.kind === 'hint') {
    return (
      <section
        role="status"
        data-ticket-result="hint"
        className="rounded-lg border border-line bg-surface-subtle px-4 py-3.5 text-sm text-ink-secondary sm:px-6"
      >
        <p className="font-medium text-ink">Gợi ý nhập số vé</p>
        <p className="mt-1 leading-relaxed" data-ticket-message="true">
          {outcome.message}
        </p>
      </section>
    );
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
  const checkedRange = formatCheckedRange(result.checkedPrizes);
  const isPartial = result.digitsProvided < 6;
  const ticketLabel = isPartial
    ? `Dãy ${result.digitsProvided} số cuối`
    : 'Vé';

  if (!result.isWinner) {
    return (
      <section
        role="status"
        data-ticket-result="no-match"
        className="overflow-hidden rounded-lg border border-line bg-surface"
      >
        <div className="px-4 py-5 sm:px-6">
          <p
            className="text-base font-semibold text-ink"
            data-ticket-message="true"
          >
            {ticketLabel}{' '}
            <span className="font-mono tabular-nums text-primary">
              {result.ticket}
            </span>{' '}
            {isPartial
              ? `chưa trúng các giải đã dò (${checkedRange})`
              : 'chưa trúng các giải chính'}{' '}
            của đài {provinceName} ({weekdayLabel}, {dateVi}).
          </p>
          <p className="mt-1.5 text-xs text-ink-muted sm:text-sm">
            Đã đối chiếu{' '}
            <span className="font-mono tabular-nums">{result.rowsChecked}</span>{' '}
            lô thuộc {checkedRange}.
          </p>
        </div>
        <TicketUncheckedNotice uncheckedPrizes={result.uncheckedPrizes} />
      </section>
    );
  }

  const hasSpecial = result.matches.some((match) => match.prize === 'DB');

  return (
    <section
      role="status"
      data-ticket-result="winner"
      className="overflow-hidden rounded-lg border border-ok-line bg-surface"
    >
      <div
        className={`border-b px-4 py-4 sm:px-6 ${
          hasSpecial
            ? 'border-gold-line bg-gold-soft text-gold-ink'
            : 'border-ok-line bg-ok-soft text-ok-ink'
        }`}
      >
        <p className="text-base font-bold sm:text-lg" data-ticket-message="true">
          Chúc mừng! {ticketLabel}{' '}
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

      <TicketUncheckedNotice uncheckedPrizes={result.uncheckedPrizes} />
    </section>
  );
}
