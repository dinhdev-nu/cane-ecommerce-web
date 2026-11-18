"use client";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
export function AdminPopover({
  className,
  triggerClassName,
  label,
  trigger,
  children,
}: {
  className: string;
  triggerClassName?: string;
  label?: string;
  trigger: ReactNode;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDetailsElement>(null);
  const [open, setOpen] = useState(false);
  const contentId = useId();
  useEffect(() => {
    function close() {
      const element = ref.current;
      if (!element?.open) return;
      element.open = false;
      element.querySelector("summary")?.focus();
    }
    const key = (event: KeyboardEvent) => {
      if (event.key === "Escape" && ref.current?.open) {
        event.preventDefault();
        close();
      }
    };
    const outside = (event: PointerEvent) => {
      if (event.target instanceof Node && !ref.current?.contains(event.target)) close();
    };
    document.addEventListener("keydown", key);
    document.addEventListener("pointerdown", outside);
    return () => {
      document.removeEventListener("keydown", key);
      document.removeEventListener("pointerdown", outside);
    };
  }, []);
  return (
    <details
      ref={ref}
      className={className}
      onToggle={(event) => setOpen(event.currentTarget.open)}
    >
      <summary
        className={triggerClassName}
        role="button"
        aria-label={label}
        aria-expanded={open}
        aria-controls={contentId}
      >
        {trigger}
      </summary>
      <div className="admin-popover" id={contentId}>
        {children}
      </div>
    </details>
  );
}
