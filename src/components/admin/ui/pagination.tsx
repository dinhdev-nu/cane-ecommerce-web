export function AdminPagination({
  page,
  pageSize,
  total,
  onChange,
}: {
  page: number;
  pageSize: number;
  total: number;
  onChange: (page: number) => void;
}) {
  return (
    <nav className="admin-pagination" aria-label="Phân trang">
      <span className="admin-muted">
        {total} kết quả · Trang {page}/{Math.max(1, Math.ceil(total / pageSize))}
      </span>
      <div className="admin-actions">
        <button
          className="admin-button admin-button--compact"
          disabled={page <= 1}
          onClick={() => onChange(page - 1)}
        >
          Trước
        </button>
        <button
          className="admin-button admin-button--compact"
          disabled={page * pageSize >= total}
          onClick={() => onChange(page + 1)}
        >
          Sau
        </button>
      </div>
    </nav>
  );
}
