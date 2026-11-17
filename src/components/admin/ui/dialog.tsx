"use client";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { AdminIcon } from "./icon";
import { AdminFeedback } from "@/providers/admin/feedback-provider";

export function AdminDialog({
  title,
  children,
  onClose,
  busy = false,
  drawer = false,
  description,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
  busy?: boolean;
  drawer?: boolean;
  description?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [dirty, setDirty] = useState(false),
    [discard, setDiscard] = useState(false);
  const requestClose = () => (dirty ? setDiscard(true) : onClose());
  const titleId = useId(),
    descriptionId = useId();
  useEffect(() => {
    const dialog = ref.current;
    const previous = document.activeElement;
    dialog?.showModal();
    return () => {
      dialog?.close();
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus();
    };
  }, []);
  return (
    <>
      <dialog
        ref={ref}
        className={`admin-dialog${drawer ? " admin-drawer" : ""}`}
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        onChange={(event) => {
          if (event.target instanceof Element && event.target.closest("form[data-admin-write]"))
            setDirty(true);
        }}
        onCancel={(event) => {
          event.preventDefault();
          if (!busy) requestClose();
        }}
      >
        <header className="admin-dialog-header">
          <div>
            <h2 id={titleId}>{title}</h2>
            {description ? (
              <p className="admin-muted" id={descriptionId}>
                {description}
              </p>
            ) : null}
          </div>
          <button
            type="button"
            className="admin-icon-button"
            aria-label="Đóng"
            onClick={requestClose}
            disabled={busy}
          >
            <AdminIcon name="close" />
          </button>
        </header>
        <AdminFeedback />
        {children}
      </dialog>
      {discard ? (
        <AdminDialog title="Bỏ thay đổi chưa gửi?" onClose={() => setDiscard(false)}>
          <p>Nội dung đang nhập chưa được gửi.</p>
          <footer className="admin-dialog-footer">
            <button className="admin-button" onClick={() => setDiscard(false)}>
              Quay lại
            </button>
            <button className="admin-button admin-danger" onClick={onClose}>
              Bỏ thay đổi
            </button>
          </footer>
        </AdminDialog>
      ) : null}
    </>
  );
}
