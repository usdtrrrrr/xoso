// app/_components/TicketUncheckedNotice.tsx — Lists prize tiers that could not be checked due to fewer than 6 digits
import type { PrizeCode } from '@/lib/db';
import type { UncheckedPrize } from '@/lib/ticket';

export const PRIZE_LABELS: Readonly<Record<PrizeCode, string>> = {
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

interface UncheckedGroup {
  requiredDigits: number;
  prizes: PrizeCode[];
}

export function groupUncheckedPrizes(
  uncheckedPrizes: readonly UncheckedPrize[],
): UncheckedGroup[] {
  const byDigits = new Map<number, PrizeCode[]>();
  for (const item of uncheckedPrizes) {
    const existing = byDigits.get(item.requiredDigits);
    if (existing) {
      existing.push(item.prize);
    } else {
      byDigits.set(item.requiredDigits, [item.prize]);
    }
  }

  return Array.from(byDigits.entries())
    .sort(([a], [b]) => a - b)
    .map(([requiredDigits, prizes]) => ({ requiredDigits, prizes }));
}

export function formatUncheckedGroupText(group: UncheckedGroup): string {
  const names = group.prizes.map((code) => PRIZE_LABELS[code]).join(', ');
  return `Cần đủ ${group.requiredDigits} chữ số để dò ${names}`;
}

interface TicketUncheckedNoticeProps {
  uncheckedPrizes: readonly UncheckedPrize[];
}

export function TicketUncheckedNotice({
  uncheckedPrizes,
}: TicketUncheckedNoticeProps) {
  if (uncheckedPrizes.length === 0) {
    return null;
  }

  const groups = groupUncheckedPrizes(uncheckedPrizes);

  return (
    <div
      data-ticket-unchecked="true"
      className="border-t border-line bg-surface-subtle px-4 py-3 text-xs text-ink-secondary sm:px-6 sm:text-sm"
    >
      {groups.length === 1 ? (
        <p>{formatUncheckedGroupText(groups[0])}.</p>
      ) : (
        <div className="space-y-1">
          <p className="font-medium text-ink">
            Chưa đủ chữ số để dò hết các giải:
          </p>
          <ul className="list-disc space-y-0.5 pl-5">
            {groups.map((group) => (
              <li key={group.requiredDigits}>
                {formatUncheckedGroupText(group)}.
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
