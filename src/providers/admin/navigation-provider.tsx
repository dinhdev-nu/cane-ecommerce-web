"use client";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useState,
  type ReactNode,
} from "react";
import { AdminDialog } from "@/components/admin/ui/dialog";
const Context = createContext<((id: string, active: boolean) => void) | null>(null);
const GuardContext = createContext<() => boolean>(() => false);
const DiscardContext = createContext<() => void>(() => {});
export function AdminNavigationProvider({ children }: { children: ReactNode }) {
  const [locks] = useState(() => new Set<string>());
  const [destination, setDestination] = useState<string | null>(null);
  const register = useCallback(
    (id: string, active: boolean) => {
      if (active) locks.add(id);
      else locks.delete(id);
    },
    [locks],
  );
  useEffect(() => {
    const click = (event: MouseEvent) => {
      if (
        !locks.size ||
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      )
        return;
      const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
      if (
        !(link instanceof HTMLAnchorElement) ||
        link.target === "_blank" ||
        link.origin !== location.origin ||
        !link.pathname.startsWith("/admin")
      )
        return;
      event.preventDefault();
      event.stopPropagation();
      setDestination(link.href);
    };
    document.addEventListener("click", click, true);
    const unload = (event: BeforeUnloadEvent) => {
      if (locks.size) event.preventDefault();
    };
    window.addEventListener("beforeunload", unload);
    return () => {
      document.removeEventListener("click", click, true);
      window.removeEventListener("beforeunload", unload);
    };
  }, [locks]);
  return (
    <Context value={register}>
      <GuardContext value={() => locks.size > 0}>
        <DiscardContext value={() => locks.clear()}>
          {children}
          {destination ? (
            <AdminDialog title="Bỏ thay đổi chưa lưu?" onClose={() => setDestination(null)}>
              <p>Kiểm tra hoặc lưu công việc đang mở trước khi chuyển mục.</p>
              <footer className="admin-dialog-footer">
                <button className="admin-button" onClick={() => setDestination(null)}>
                  Quay lại
                </button>
                <button
                  className="admin-button admin-danger"
                  onClick={() => {
                    locks.clear();
                    window.location.assign(destination);
                  }}
                >
                  Bỏ thay đổi và chuyển
                </button>
              </footer>
            </AdminDialog>
          ) : null}
        </DiscardContext>
      </GuardContext>
    </Context>
  );
}
export const useAdminNavigationGuard = () => useContext(GuardContext);
export const useAdminDiscard = () => useContext(DiscardContext);
export function useAdminNavigationLock(active: boolean) {
  const register = useContext(Context);
  const id = useId();
  useEffect(() => {
    register?.(id, active);
    return () => register?.(id, false);
  }, [register, id, active]);
}
