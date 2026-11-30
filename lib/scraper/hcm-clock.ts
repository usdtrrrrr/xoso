const ICT_TIME_ZONE = 'Asia/Ho_Chi_Minh';
const DAILY_CUTOFF_HOUR = 16;
const DAILY_CUTOFF_MINUTE = 40;

export interface HcmClockSnapshot {
  isoDate: string;
  hour: number;
  minute: number;
  second: number;
  formatted: string;
  afterCutoff: boolean;
}

export function resolveClockDate(clockOverride?: string): Date {
  const trimmed = clockOverride?.trim();
  if (!trimmed) {
    return new Date();
  }
  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) {
    throw new Error(
      `Invalid DAILY_SYNC_NOW timestamp "${trimmed}". Expected ISO-8601 date/time.`,
    );
  }
  return parsed;
}

export function getHcmClockSnapshot(now: Date = new Date()): HcmClockSnapshot {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: ICT_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  });

  const parts = Object.fromEntries(
    formatter.formatToParts(now).map((part) => [part.type, part.value]),
  );
  const year = parts.year ?? '1970';
  const month = parts.month ?? '01';
  const day = parts.day ?? '01';
  const hourStr = parts.hour ?? '00';
  const minuteStr = parts.minute ?? '00';
  const secondStr = parts.second ?? '00';

  const hour = Number.parseInt(hourStr, 10);
  const minute = Number.parseInt(minuteStr, 10);
  const second = Number.parseInt(secondStr, 10);
  const isoDate = `${year}-${month}-${day}`;
  const afterCutoff =
    hour > DAILY_CUTOFF_HOUR ||
    (hour === DAILY_CUTOFF_HOUR && minute >= DAILY_CUTOFF_MINUTE);

  return {
    isoDate,
    hour,
    minute,
    second,
    formatted: `${isoDate} ${hourStr}:${minuteStr}:${secondStr} +07:00`,
    afterCutoff,
  };
}

export function shiftIsoDate(isoDate: string, deltaDays: number): string {
  const baseMs = Date.parse(`${isoDate}T00:00:00.000Z`);
  if (Number.isNaN(baseMs)) {
    throw new Error(`Invalid ISO date "${isoDate}".`);
  }
  return new Date(baseMs + deltaDays * 86_400_000).toISOString().slice(0, 10);
}
