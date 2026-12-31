"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import { usePathname } from "next/navigation";
import { useOverlayBackground } from "@/hooks/use-overlay-background";

export type StorefrontPanel = "menu" | "cart" | "checkout" | "order";
type StorefrontUI = {
  activePanel: StorefrontPanel | null;
  exitingPanels: StorefrontPanel[];
  backdropRef: RefObject<HTMLDivElement | null>;
  lastInputWasTouch: RefObject<boolean>;
  openPanel: (panel: StorefrontPanel) => void;
  closePanel: () => void;
  panelExited: (panel: StorefrontPanel) => void;
};
const UIContext = createContext<StorefrontUI | null>(null);

export function StorefrontUIProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const backdropRef = useRef<HTMLDivElement>(null);
  const lastInputWasTouch = useRef(false);
  useEffect(() => {
    const listeners = new AbortController();
    const options = { capture: true, signal: listeners.signal };
    document.addEventListener(
      "pointerdown",
      (event) => {
        lastInputWasTouch.current = event.pointerType === "touch";
      },
      options,
    );
    document.addEventListener(
      "keydown",
      () => {
        lastInputWasTouch.current = false;
      },
      options,
    );
    document.addEventListener(
      "click",
      (event) => {
        // Keyboard and assistive technology can activate controls without pointerdown.
        if (event.detail === 0 && !(event instanceof PointerEvent && event.pointerType === "touch"))
          lastInputWasTouch.current = false;
      },
      options,
    );
    return () => listeners.abort();
  }, []);
  const [panelState, setPanelState] = useState<{
    pathname: string;
    panel: StorefrontPanel | null;
    exiting: StorefrontPanel[];
  }>(() => ({ pathname, panel: null, exiting: [] }));
  // Transient panels belong to the route; shared cart data lives in its provider.
  if (panelState.pathname !== pathname) setPanelState({ pathname, panel: null, exiting: [] });
  const activePanel = panelState.pathname === pathname ? panelState.panel : null;
  const exitingPanels = panelState.exiting;
  useOverlayBackground(
    activePanel !== null || exitingPanels.length > 0,
    activePanel === "checkout" ||
      activePanel === "order" ||
      (activePanel === null &&
        (exitingPanels.includes("checkout") || exitingPanels.includes("order"))),
  );
  const openPanel = useCallback(
    (panel: StorefrontPanel) => {
      setPanelState((current) => ({
        pathname,
        panel,
        exiting:
          current.pathname !== pathname
            ? []
            : [
                ...current.exiting.filter((exiting) => exiting !== panel),
                ...(current.panel && current.panel !== panel ? [current.panel] : []),
              ],
      }));
    },
    [pathname],
  );
  const closePanel = useCallback(
    () =>
      setPanelState((current) =>
        current.panel === null
          ? current
          : {
              ...current,
              panel: null,
              exiting: [...current.exiting, current.panel],
            },
      ),
    [],
  );
  const panelExited = useCallback((panel: StorefrontPanel) => {
    setPanelState((current) =>
      current.exiting.includes(panel)
        ? {
            ...current,
            exiting: current.exiting.filter((item) => item !== panel),
          }
        : current,
    );
  }, []);
  const value = useMemo(
    () => ({
      activePanel,
      exitingPanels,
      backdropRef,
      lastInputWasTouch,
      openPanel,
      closePanel,
      panelExited,
    }),
    [activePanel, exitingPanels, openPanel, closePanel, panelExited],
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
