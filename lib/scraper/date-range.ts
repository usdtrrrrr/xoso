const ONE_DAY_MS = 24 * 60 * 60 * 1000;
const VN_OFFSET_MS = 7 * 60 * 60 * 1000;
const XSMN_COMPLETE_HOUR_VN = 17;

function formatIsoDateUtc(timestampMs: number): string {
  return new Date(timestampMs).toISOString().slice(0, 10);
}

function parseIsoDateUtc(isoDate: string): number {
  return Date.parse(`${isoDate}T00:00:00.000Z`);
}

export function getTodayIsoDateUtc(): string {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Returns the latest completed XSMN draw date (YYYY-MM-DD) using Vietnam time (UTC+7).
 * XSMN draws finish by ~16:35 ICT, so before 17:00 ICT yesterday is the latest completed draw.
 */
export function getLatestCompletedDrawDateUtc(now: Date = new Date()): string {
  const vnTime = new Date(now.getTime() + VN_OFFSET_MS);
  const vnHour = vnTime.getUTCHours();
  const baseMs = Date.UTC(
    vnTime.getUTCFullYear(),
    vnTime.getUTCMonth(),
    vnTime.getUTCDate(),
  );
  const completedMs = vnHour >= XSMN_COMPLETE_HOUR_VN ? baseMs : baseMs - ONE_DAY_MS;
  return formatIsoDateUtc(completedMs);
}

/**
 * Returns `days` ISO calendar dates walking backwards starting from `startDate` (inclusive).
 */
export function getBackwardsIsoDates(startDate: string, days: number): string[] {
  const startMs = parseIsoDateUtc(startDate);
  if (Number.isNaN(startMs) || days <= 0) {
    return [];
  }

  const dates: string[] = [];
  for (let offset = 0; offset < days; offset += 1) {
    dates.push(formatIsoDateUtc(startMs - offset * ONE_DAY_MS));
  }
  return dates;
}

/**
 * XSMN draws 4 provinces on Saturday and 3 provinces Sunday through Friday.
 */
export function getExpectedProvinceCount(isoDate: string): number {
  const ms = parseIsoDateUtc(isoDate);
  if (Number.isNaN(ms)) return 3;
  return new Date(ms).getUTCDay() === 6 ? 4 : 3;
}

/**
 * Returns every ISO date strictly after `afterDate` up to and including `upToDate`.
 * Guarantees already stored dates are never included.
 */
export function getNewerIsoDates(
  afterDate: string | null,
  upToDate: string,
  initialStartDate?: string,
): string[] {
  const endMs = parseIsoDateUtc(upToDate);
  if (Number.isNaN(endMs)) {
    return [];
  }

  let cursorMs: number;
  if (afterDate) {
    const afterMs = parseIsoDateUtc(afterDate);
    if (Number.isNaN(afterMs)) {
      return [];
    }
    cursorMs = afterMs + ONE_DAY_MS;
  } else if (initialStartDate) {
    const startMs = parseIsoDateUtc(initialStartDate);
    if (Number.isNaN(startMs)) {
      return [];
    }
    cursorMs = startMs;
  } else {
    cursorMs = endMs;
  }

  const dates: string[] = [];
  while (cursorMs <= endMs) {
    dates.push(formatIsoDateUtc(cursorMs));
    cursorMs += ONE_DAY_MS;
  }
  return dates;
}
