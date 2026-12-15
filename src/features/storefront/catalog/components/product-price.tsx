"use client";
import { formatVnd } from "@/lib/money";
import { useLocale } from "@/components/storefront/locale";
import { useHydrated } from "@/hooks/use-hydrated";
import { commerceCopy } from "../../commerce-copy";
import { catalogCopy } from "../catalog-copy";
import { usePrices } from "../hooks/use-prices";
import styles from "./product-card.module.css";

export function ProductPrice({ sku }: { sku: string }) {
  const locale = useLocale();
  const copy = catalogCopy[locale];
  const common = commerceCopy[locale];
  const hydrated = useHydrated();
  const query = usePrices(hydrated);
  const price =
    !hydrated || query.isError ? undefined : query.data?.items.find((item) => item.sku === sku);
  return (
    <span className={styles.pendingPrice} data-product-price aria-live="polite" aria-atomic="true">
      {price ? (
        formatVnd(price.priceVnd)
      ) : !hydrated || query.isPending ? (
        copy.loadingPrice
      ) : (
        <>
          {`${common.priceUnavailable}.`}{" "}
          <button
            type="button"
            onClick={() => void query.refetch({ cancelRefetch: false })}
            disabled={query.isFetching}
          >
            {copy.retryPrice}
          </button>
        </>
      )}
    </span>
  );
}
