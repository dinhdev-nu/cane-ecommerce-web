"use client";
import { useCallback, useRef, useState, type FormEvent, type ReactNode } from "react";
import { useAdmin } from "@/providers/admin/admin-provider";
import { AdminError } from "@/components/admin/ui/notice";
import { createIntent, sendIntent, uncertain, type WriteIntent } from "../intent";
import { AdminApiError } from "@/services/http/admin/client";
import { useAdminFeedback } from "@/providers/admin/feedback-provider";
import { useAdminNavigationLock } from "@/providers/admin/navigation-provider";

export function OperationForm({
  build,
  onDone,
  onRefresh,
  onBusy,
  children,
  label = "Xác nhận",
  danger = false,
}: {
  build: (form: FormData) => { path: string; body: unknown };
  onDone: () => void;
  onRefresh: () => Promise<unknown>;
  onBusy: (busy: boolean) => void;
  children: ReactNode;
  label?: string;
  danger?: boolean;
}) {
  const { client } = useAdmin();
  const notify = useAdminFeedback();
  const [pending, setPending] = useState(false);
  const [intent, setIntent] = useState<WriteIntent | null>(null);
  const [error, setError] = useState<unknown>(null);
  const sending = useRef(false);
  const [dirty, setDirty] = useState(false);
  useAdminNavigationLock(dirty || pending || !!intent);
  const [valid, setValid] = useState(false);
  const attach = useCallback((form: HTMLFormElement | null) => {
    if (form) setValid(form.checkValidity());
  }, []);
  async function send(current: WriteIntent) {
    if (sending.current) return;
    sending.current = true;
    setPending(true);
    onBusy(true);
    setError(null);
    try {
      await sendIntent(client, current);
      notify(
        current.path.endsWith("/resend-link")
          ? "Đã xếp email gửi link. Chưa xác nhận email đã được giao."
          : "Đã ghi nhận kết quả thao tác. Đang đọc lại hiện trạng; biên nhận không thay thế dữ liệu hiện hành.",
      );
      onDone();
    } catch (failure) {
      setError(failure);
      if (!uncertain(failure)) {
        setIntent(null);
        onBusy(false);
      }
    } finally {
      setPending(false);
      sending.current = false;
    }
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (intent || pending) return;
    try {
      const request = build(new FormData(event.currentTarget));
      const current = createIntent(request.path, request.body);
      setIntent(current);
      void send(current);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Dữ liệu chưa hợp lệ.");
    }
  }
  const unknown = !!intent && !pending;
  const mustRefresh = error instanceof AdminApiError && error.status === 409 && !uncertain(error);
  return (
    <form
      data-admin-write
      ref={attach}
      onSubmit={submit}
      onChange={(event) => {
        setDirty(true);
        setValid(event.currentTarget.checkValidity());
      }}
      className="admin-dialog-form"
    >
      <div className="admin-dialog-body admin-stack">
        <fieldset disabled={pending || unknown} className="admin-form-fields">
          {children}
        </fieldset>
        {typeof error === "string" ? (
          <p className="admin-notice admin-notice-error" role="alert">
            {error}
          </p>
        ) : error ? (
          <AdminError error={error} />
        ) : null}
        {unknown ? (
          <div className="admin-notice admin-stack">
            <p>Kết quả chưa rõ. Thử lại sẽ dùng đúng yêu cầu và mã thao tác cũ.</p>
            <button type="button" className="admin-button" onClick={() => void send(intent!)}>
              Kiểm tra / thử lại cùng thao tác
            </button>
            <button
              type="button"
              className="admin-text-button"
              onClick={() =>
                void onRefresh()
                  .then(() => {
                    notify(
                      "Kết quả thao tác trước vẫn chưa được xác nhận. Hãy kiểm tra hiện trạng và lịch sử vừa đọc trước khi quyết định thao tác mới.",
                    );
                    setIntent(null);
                    onBusy(false);
                    onDone();
                  })
                  .catch(setError)
              }
            >
              Đọc lại và mở hiện trạng để kiểm tra
            </button>
          </div>
        ) : null}
      </div>
      {!unknown ? (
        <footer className="admin-dialog-footer">
          {error ? (
            <button
              type="button"
              className="admin-button"
              disabled={pending}
              onClick={() => void onRefresh().then(onDone).catch(setError)}
            >
              Tải lại để quyết định
            </button>
          ) : null}
          <button
            className={`admin-button ${danger ? "admin-button--danger" : "admin-button--primary"}`}
            disabled={pending || !valid || mustRefresh}
          >
            {pending ? "Đang xử lý…" : label}
          </button>
        </footer>
      ) : null}
    </form>
  );
}
