import { AdminApiError } from "@/services/http/admin/client";

export function adminErrorMessage(error: unknown): string {
  if (!(error instanceof AdminApiError)) return "Không thể tải dữ liệu. Vui lòng thử lại.";
  if (error.status === 401) return "Phiên đã hết hạn. Đăng nhập lại để tiếp tục.";
  if (error.status === 403)
    return "Quyền thao tác đã thay đổi. Hãy kiểm tra dữ liệu và quyền hiện tại.";
  if (error.status === 429)
    return `Bạn thao tác quá nhanh. Thử lại${error.retryAfter ? ` sau ${error.retryAfter} giây` : " sau ít phút"}.`;
  if (error.code === "RESULT_UNKNOWN")
    return "Chưa xác nhận được kết quả. Kiểm tra dữ liệu hiện tại trước khi quyết định thử lại cùng thao tác.";
  if (error.code === "STOCK_CONFLICT")
    return `Tồn đã thay đổi${error.currentStockQty === null ? "" : ` thành ${error.currentStockQty}`}. Kiểm tra lại trước khi tạo thao tác mới.`;
  if (error.status === 409)
    return "Dữ liệu đã thay đổi hoặc thao tác không còn phù hợp. Tải lại và kiểm tra trước khi tiếp tục.";
  if (error.status === 400 || error.status === 422)
    return "Thông tin chưa hợp lệ. Kiểm tra các trường bên dưới.";
  if (error.status === 404) return "Không tìm thấy dữ liệu cần xem.";
  return "Dịch vụ tạm thời chưa sẵn sàng. Vui lòng thử lại.";
}
export function AdminError({ error }: { error: unknown }) {
  if (!error) return null;
  return (
    <div className="admin-notice admin-notice-error" role="alert">
      <p>{adminErrorMessage(error)}</p>
      {error instanceof AdminApiError ? (
        <>
          {Object.entries(error.fields).map(([field, message]) => (
            <p key={field}>
              <strong>{field}:</strong> {message}
            </p>
          ))}
          {error.requestId ? <small>Mã hỗ trợ: {error.requestId}</small> : null}
        </>
      ) : null}
    </div>
  );
}
