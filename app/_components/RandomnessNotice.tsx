export function RandomnessNotice() {
  return (
    <aside
      aria-label="Lưu ý về tính ngẫu nhiên"
      className="rounded-lg border border-line bg-surface-subtle px-4 py-3.5 text-xs leading-relaxed text-ink-secondary sm:px-5 sm:text-sm"
    >
      <p>
        <strong className="font-semibold text-ink">Lưu ý thống kê:</strong> Kết
        quả xổ số kiến thiết hoàn toàn ngẫu nhiên và độc lập giữa từng kỳ quay.
        Mọi số liệu tần suất loto hay lô gan chỉ phản ánh lịch sử đã mở thưởng
        và không thể dự đoán kết quả kỳ quay tiếp theo.
      </p>
    </aside>
  );
}
