"use client";
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  type ReactNode,
  type RefObject,
} from "react";
import type { Locale } from "@/lib/storefront-locale";
import { shellCopy } from "./shell-copy";

const StorefrontLocale = createContext<Locale>("vi");
type Draft = "contact" | "checkout" | "pending";
const LocaleDrafts = createContext<RefObject<Set<Draft>> | null>(null);

export function LocaleProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  const drafts = useRef(new Set<Draft>());
  return (
    <StorefrontLocale value={locale}>
      <LocaleDrafts value={drafts}>{children}</LocaleDrafts>
    </StorefrontLocale>
  );
}

export function useLocale() {
  return useContext(StorefrontLocale);
}

// Switching root layouts reloads the page. Track only flags, never the form values.
export function useLocaleDraft(draft: Draft | null) {
  const drafts = useContext(LocaleDrafts);
  useEffect(() => {
    if (!draft || !drafts) return;
    const active = drafts.current;
    active.add(draft);
    return () => {
      active.delete(draft);
    };
  }, [drafts, draft]);
}

export function useConfirmLocaleChange() {
  const drafts = useContext(LocaleDrafts);
  const locale = useLocale();
  return () => {
    // A pending order already has a beforeunload prompt.
    if (!drafts?.current.size || drafts.current.has("pending")) return true;
    return window.confirm(shellCopy[locale].menu.confirmChange);
  };
}
