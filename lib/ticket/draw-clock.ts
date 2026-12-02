// lib/ticket/draw-clock.ts — Pure Asia/Ho_Chi_Minh clock helpers for ticket-checker availability messages
import type { DrawEntry } from '@/lib/db';
import { getTodayStatus } from '@/lib/results/status';
import { getHcmClockSnapshot } from '@/lib/scraper/hcm-clock';

export interface EmptyDrawMessageInput {
  chosenDate: string;
  provinceName: string;
  now?: Date;
  /** Optional lineup rows for today; defaults to empty when province has 0 rows */
  lineupRows?: readonly DrawEntry[];
}

export interface FutureDateCheckResult {
  isFuture: boolean;
  todayDate: string;
}

function formatViDate(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function checkFutureDrawDate(
  chosenDate: string,
  now: Date = new Date(),
): FutureDateCheckResult {
  const todayDate = getHcmClockSnapshot(now).isoDate;
  return {
    isFuture: chosenDate > todayDate,
    todayDate,
  };
}

/**
 * Resolves the Vietnamese message when no rows are stored for a chosen
 * province and date, distinguishing today's incomplete draw from past dates.
 */
export function resolveEmptyDrawMessage({
  chosenDate,
  provinceName,
  now = new Date(),
  lineupRows = [],
}: EmptyDrawMessageInput): string {
  const statusInfo = getTodayStatus(now, lineupRows);
  const dateVi = formatViDate(chosenDate);

  if (chosenDate === statusInfo.todayDate && statusInfo.status !== 'complete') {
    return `Kết quả hôm nay chưa có, thường có sau 16:35 (đài ${provinceName}, ${dateVi}).`;
  }

  return `Chưa có dữ liệu kết quả lưu trữ cho đài ${provinceName} ngày ${dateVi}.`;
}
