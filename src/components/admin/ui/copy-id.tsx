"use client";
import { useState } from "react";
export function CopyId({ value, label = "ID" }: { value: string; label?: string }) {
  const [result, setResult] = useState("");
  return (
    <span className="admin-copy-id">
      <span className="admin-break">{value}</span>
      <button
        type="button"
        className="admin-text-button"
        aria-label={`Sao chép ${label}`}
        onClick={() =>
          void navigator.clipboard
            .writeText(value)
            .then(() => setResult("Đã sao chép"))
            .catch(() => setResult("Chưa sao chép được; chọn toàn bộ ID để sao chép."))
        }
      >
        Sao chép
      </button>
      <small role="status">{result}</small>
    </span>
  );
}
