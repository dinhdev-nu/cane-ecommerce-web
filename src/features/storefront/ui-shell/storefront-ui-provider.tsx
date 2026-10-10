"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type StorefrontPanel = "menu" | "cart";
type StorefrontUI = {
  activePanel: StorefrontPanel | null;
  openPanel: (panel: StorefrontPanel) => void;
  closePanel: () => void;
};
const UIContext = createContext<StorefrontUI | null>(null);

export function StorefrontUIProvider({ children }: { children: ReactNode }) {
  const [activePanel, setActivePanel] = useState<StorefrontPanel | null>(null);
  const openPanel = useCallback((panel: StorefrontPanel) => {
    setActivePanel(panel);
  }, []);
  const closePanel = useCallback(() => setActivePanel(null), []);
  const value = useMemo(
    () => ({ activePanel, openPanel, closePanel }),
    [activePanel, openPanel, closePanel],
  );

  return <UIContext value={value}>{children}</UIContext>;
}

export function useStorefrontUI() {
  const context = useContext(UIContext);
  if (!context) {
    throw new Error("useStorefrontUI must be used inside StorefrontUIProvider");
  }
  return context;
}
