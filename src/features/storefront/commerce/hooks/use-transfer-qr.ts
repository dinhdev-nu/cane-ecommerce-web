import { useEffect, useRef, useState } from "react";

export function useTransferQr(payload: string | null) {
  const card = useRef<HTMLDivElement>(null);
  const [image, setImage] = useState<string | null | undefined>(payload ? undefined : null);

  useEffect(() => {
    const element = card.current;
    if (!payload || !element) return;
    let disposed = false;
    let url: string | undefined;
    async function load(data: string, target: HTMLDivElement) {
      try {
        const { renderTransferQr } = await import("../transfer-qr");
        if (disposed) return;
        const blob = await renderTransferQr(data, target);
        if (disposed) return;
        url = URL.createObjectURL(blob);
        setImage(url);
      } catch {
        if (!disposed) setImage(null);
      }
    }
    void load(payload, element);
    return () => {
      disposed = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [payload]);
  return { card, image, onError: () => setImage(null) };
}
