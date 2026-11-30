// app/_components/TicketNotice.tsx — Always-visible disclaimer for ticket checker results
export function TicketNotice() {
  return (
    <aside
      aria-label="Lưu ý khi dò vé số"
      data-ticket-notice="true"
      className="rounded-lg border border-line bg-surface-subtle px-4 py-3.5 text-xs leading-relaxed text-ink-secondary sm:px-5 sm:text-sm"
    >
      <p>
        <strong className="font-semibold text-ink">Lưu ý dò vé số:</strong> Công
        cụ chỉ đối chiếu 9 hạng giải chính (từ Giải 8 đến Giải Đặc Biệt),{' '}
        <strong className="font-semibold text-ink">
          không bao gồm giải phụ đặc biệt và giải khuyến khích
        </strong>
        . Kết quả dò trên trang chỉ mang tính tham khảo và không được lưu lại;
        vui lòng{' '}
        <strong className="font-semibold text-ink">
          đối chiếu trực tiếp với công ty xổ số kiến thiết phát hành vé
        </strong>{' '}
        để xác nhận quyền lĩnh thưởng.
      </p>
    </aside>
  );
}
