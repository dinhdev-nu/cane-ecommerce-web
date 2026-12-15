"use client";
import { createContext, useContext, type ReactNode } from "react";
import type { Locale } from "@/lib/storefront-locale";

const StorefrontLocale = createContext<Locale>("vi");

export function LocaleProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  return <StorefrontLocale value={locale}>{children}</StorefrontLocale>;
}

export function useLocale() {
  return useContext(StorefrontLocale);
}
