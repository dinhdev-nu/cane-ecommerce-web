"use client";
import { createContext, useContext, useState, type ReactNode } from "react";
const Context = createContext<{ message: string; notify: (message: string) => void }>({
  message: "",
  notify: () => {},
});
export function AdminFeedbackProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState("");
  return (
    <Context value={{ message, notify: setMessage }}>
      {children}
      <AdminFeedback global />
    </Context>
  );
}
export const useAdminFeedback = () => useContext(Context).notify;

/** Modal siblings are inert: repeat feedback inside the active dialog for keyboard/AT access. */
export function AdminFeedback({ global = false }: { global?: boolean }) {
  const { message, notify } = useContext(Context);
  if (!message) return null;
  return (
    <div
      className={
        global
          ? "admin-feedback admin-feedback-global admin-notice"
          : "admin-notice admin-feedback-inline"
      }
      role="status"
    >
      <span>{message}</span>
      <button
        type="button"
        className="admin-text-button"
        aria-label="Đóng thông báo"
        onClick={() => notify("")}
      >
        Đóng
      </button>
    </div>
  );
}
