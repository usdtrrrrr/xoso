// app/_components/TicketCheckerForm.tsx — Plain GET form (?ve=&ngay=&dai=) with zero client JS
import type { ProvinceInfo } from '@/lib/provinces';

interface TicketCheckerFormProps {
  todayDate: string;
  selectedDate: string;
  weekdayLabel: string;
  lineupProvinces: readonly ProvinceInfo[];
  selectedProvinceSlug: string;
  ticketValue: string;
}

export function TicketCheckerForm({
  todayDate,
  selectedDate,
  weekdayLabel,
  lineupProvinces,
  selectedProvinceSlug,
  ticketValue,
}: TicketCheckerFormProps) {
  return (
    <section
      aria-labelledby="ticket-form-heading"
      className="rounded-lg border border-line bg-surface p-4 sm:p-6"
    >
      <div className="mb-4 space-y-1">
        <h2
          id="ticket-form-heading"
          className="text-base font-semibold tracking-tight text-ink sm:text-lg"
        >
          Nhập thông tin tờ vé số
        </h2>
        <p className="text-xs text-ink-muted sm:text-sm">
          Chọn ngày quay trước để hiển thị đúng danh sách đài mở thưởng của ngày
          đó ({weekdayLabel}:{' '}
          {lineupProvinces.map((p) => p.name).join(', ')}).
        </p>
      </div>

      <form
        method="GET"
        action="/do-ve-so"
        className="grid grid-cols-1 gap-4 md:grid-cols-12 md:items-end"
      >
        <div className="space-y-1.5 md:col-span-4">
          <label
            htmlFor="ngay-input"
            className="block text-xs font-semibold text-ink sm:text-sm"
          >
            Ngày mở thưởng
          </label>
          <input
            id="ngay-input"
            name="ngay"
            type="date"
            defaultValue={selectedDate}
            max={todayDate}
            required
            className="min-h-[44px] w-full rounded-md border border-line-strong bg-surface px-3 py-2 font-mono text-sm tabular-nums text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          />
        </div>

        <div className="space-y-1.5 md:col-span-4">
          <label
            htmlFor="dai-select"
            className="block text-xs font-semibold text-ink sm:text-sm"
          >
            Đài mở thưởng ({weekdayLabel})
          </label>
          <select
            id="dai-select"
            name="dai"
            defaultValue={selectedProvinceSlug}
            className="min-h-[44px] w-full rounded-md border border-line-strong bg-surface px-3 py-2 text-sm text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            {lineupProvinces.map((province) => (
              <option key={province.slug} value={province.slug}>
                {province.name}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5 md:col-span-4">
          <label
            htmlFor="ve-input"
            className="block text-xs font-semibold text-ink sm:text-sm"
          >
            Dãy số trên vé (2–6 chữ số cuối)
          </label>
          <input
            id="ve-input"
            name="ve"
            type="text"
            inputMode="numeric"
            maxLength={12}
            placeholder="Ví dụ: 992 693 hoặc 2–5 số cuối"
            defaultValue={ticketValue}
            autoComplete="off"
            className="min-h-[44px] w-full rounded-md border border-line-strong bg-surface px-3 py-2 font-mono text-sm tabular-nums tracking-wider text-ink placeholder:text-ink-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1 md:col-span-12">
          <button
            type="submit"
            className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center justify-center whitespace-nowrap rounded-md bg-primary px-5 py-2.5 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            Dò vé số
          </button>
          <button
            type="submit"
            name="doiNgay"
            value="1"
            className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center justify-center whitespace-nowrap rounded-md border border-line-strong bg-surface px-4 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-surface-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            Cập nhật đài theo ngày
          </button>
        </div>
      </form>
    </section>
  );
}
