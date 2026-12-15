"use client";
import { useLocale } from "@/components/storefront/locale";
import { useHydrated } from "@/hooks/use-hydrated";
import { useShop } from "../hooks/use-shop";
import { supportHref } from "../schema";
import { shopCopy } from "../shop-copy";
import styles from "./shop-support.module.css";

export function ShopSupport({
  zaloIconOnly = false,
  email,
}: {
  zaloIconOnly?: boolean;
  email?: string;
}) {
  const copy = shopCopy[useLocale()];
  const query = useShop();
  const hydrated = useHydrated();
  // A failed refresh can still leave the last successful contact in the shared cache.
  const support = hydrated ? query.data?.support : undefined;
  const phone = supportHref(support?.phone, "phone");
  const zalo = supportHref(support?.zaloUrl, "zalo");
  const zaloLink = zalo ? (
    <a
      href={zalo}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={zaloIconOnly ? "Zalo" : undefined}
    >
      {zaloIconOnly ? (
        <span aria-hidden="true" className={styles.zaloMark} data-zalo-mark />
      ) : (
        "Zalo"
      )}
    </a>
  ) : null;

  if (zaloIconOnly) return zaloLink;

  return (
    <div role="group" aria-label={copy.support} className={styles.support}>
      {email ? <a href={`mailto:${email}`}>{email}</a> : null}
      {phone || zalo ? (
        <>
          {phone ? <a href={phone}>{support?.phone}</a> : null}
          {zaloLink}
        </>
      ) : !email ? (
        <>
          <span role="status">
            {!hydrated || query.isPending ? copy.loading : copy.unavailable}
          </span>
          {hydrated && query.isError ? (
            <button
              type="button"
              onClick={() => void query.refetch({ cancelRefetch: false })}
              disabled={query.isFetching}
            >
              {copy.retry}
            </button>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
