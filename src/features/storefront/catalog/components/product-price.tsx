"use client";
import { formatVnd } from "@/lib/money";
import { useHydrated } from "@/hooks/use-hydrated";
import { usePrices } from "../hooks/use-prices";
import styles from "./product-card.module.css";

export function ProductPrice({ sku }: { sku: string }) {
  const hydrated = useHydrated();
  const query = usePrices(hydrated);
  const price =
    !hydrated || query.isError ? undefined : query.data?.items.find((item) => item.sku === sku);
  return (
    <span className={styles.pendingPrice} data-product-price aria-live="polite" aria-atomic="true">
      {price ? (
        formatVnd(price.priceVnd)
      ) : !hydrated || query.isPending ? (
        "Loading price…"
      ) : (
        <>
          Price unavailable.{" "}
          <button
            type="button"
            onClick={() => void query.refetch({ cancelRefetch: false })}
            disabled={query.isFetching}
          >
            Retry price
          </button>
        </>
      )}
    </span>
  );
}
