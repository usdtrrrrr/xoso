// app/do-ve-so/evaluate-ticket.ts — Server-side evaluation of parsed /do-ve-so queries
import { loadProvinceDateRows } from '@/lib/results';
import {
  checkFutureDrawDate,
  checkTicket,
  resolveEmptyDrawMessage,
} from '@/lib/ticket';
import type { TicketOutcome } from '../_components/TicketResultCard';
import {
  buildTicketInputHint,
  formatViDate,
  type ParsedTicketQuery,
} from './query-helpers';

export async function evaluateTicketQuery(
  parsed: ParsedTicketQuery,
  now: Date,
): Promise<TicketOutcome> {
  const {
    rawDate,
    rawDai,
    rawTicket,
    parsedTicket,
    isDateSwitchOnly,
    activeDate,
    activeGroup,
    dateFormatValid,
    matchedInLineup,
    matchedAnyProvince,
  } = parsed;

  if (!dateFormatValid) {
    return {
      kind: 'error',
      message: `Ngày mở thưởng "${rawDate}" không hợp lệ. Vui lòng nhập đúng định dạng YYYY-MM-DD.`,
    };
  }
  if (checkFutureDrawDate(activeDate, now).isFuture) {
    return {
      kind: 'error',
      message: `Ngày ${formatViDate(activeDate)} là ngày trong tương lai, chưa có kỳ mở thưởng để dò vé.`,
    };
  }
  if (isDateSwitchOnly) {
    return { kind: 'idle' };
  }
  if (rawDai && !matchedInLineup) {
    const label = matchedAnyProvince ? matchedAnyProvince.name : rawDai;
    const lineupList = activeGroup.provinces.map((p) => p.name).join(', ');
    return {
      kind: 'error',
      message: `Đài ${label} không thuộc lịch mở thưởng ${activeGroup.label} (${formatViDate(activeDate)}). Các đài quay ngày này gồm: ${lineupList}.`,
    };
  }
  if (!rawTicket || !parsedTicket) {
    return { kind: 'idle' };
  }
  if (!parsedTicket.ok) {
    if (parsedTicket.issue === 'empty') {
      return { kind: 'idle' };
    }
    return {
      kind: 'hint',
      message: buildTicketInputHint(parsedTicket),
    };
  }
  if (!matchedInLineup) {
    return {
      kind: 'error',
      message: `Vui lòng chọn một đài thuộc lịch mở thưởng ${activeGroup.label} (${formatViDate(activeDate)}).`,
    };
  }

  try {
    const rows = await loadProvinceDateRows(matchedInLineup.name, activeDate);
    if (rows.length === 0) {
      return {
        kind: 'error',
        message: resolveEmptyDrawMessage({
          chosenDate: activeDate,
          provinceName: matchedInLineup.name,
          now,
          lineupRows: rows,
        }),
      };
    }
    const result = checkTicket(parsedTicket.digits, rows);
    return {
      kind: 'checked',
      provinceName: matchedInLineup.name,
      date: activeDate,
      weekdayLabel: activeGroup.label,
      result,
    };
  } catch {
    return {
      kind: 'error',
      message:
        'Không thể tải dữ liệu kết quả để dò vé. Vui lòng thử lại sau.',
    };
  }
}
