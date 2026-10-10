"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import { useOverlayBackground } from "@/hooks/use-overlay-background";

export type StorefrontPanel = "menu" | "cart" | "checkout";
type StorefrontUI = {
  activePanel: StorefrontPanel | null;
  openPanel: (panel: StorefrontPanel) => void;
  closePanel: () => void;
};
const UIContext = createContext<StorefrontUI | null>(null);

export function StorefrontUIProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [panelState, setPanelState] = useState<{
    pathname: string;
    panel: StorefrontPanel | null;
  }>(() => ({ pathname, panel: null }));
  // Transient panels belong to the route; shared cart data lives in its provider.
  if (panelState.pathname !== pathname)
    setPanelState({ pathname, panel: null });
  const activePanel =
    panelState.pathname === pathname ? panelState.panel : null;
  useOverlayBackground(activePanel !== null, activePanel === "checkout");
  const openPanel = useCallback(
    (panel: StorefrontPanel) => {
      setPanelState({ pathname, panel });
    },
    [pathname],
  );
  const closePanel = useCallback(
    () =>
      setPanelState((current) =>
        current.panel === null ? current : { ...current, panel: null },
      ),
    [],
  );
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
