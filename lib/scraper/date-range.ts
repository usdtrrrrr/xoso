const ONE_DAY_MS = 24 * 60 * 60 * 1000;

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
