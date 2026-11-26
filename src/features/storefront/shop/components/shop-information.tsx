"use client";
import { useShop } from "../hooks/use-shop";
import { useHydrated } from "@/hooks/use-hydrated";
import { supportHref } from "../schema";
import styles from "./shop-information.module.css";

/** Shared footer includes Landing and Contact; no unverified agency/social contacts. */
export function ShopInformation() {
  const query = useShop();
  const hydrated = useHydrated();
  const shop = !hydrated || query.isError ? undefined : query.data;
  const phone = supportHref(shop?.support?.phone, "phone");
  const zalo = supportHref(shop?.support?.zaloUrl, "zalo");
  return (
    <section
      id="shop-information"
      className={styles.information}
      aria-label="Shop information"
      data-shop-information
    >
      {!shop ? (
        <p role="status">
          {!hydrated || query.isPending ? (
            "Loading shop information…"
          ) : (
            <>
              Shop information is unavailable.{" "}
              <button
                type="button"
                onClick={() => void query.refetch({ cancelRefetch: false })}
                disabled={query.isFetching}
              >
                Retry shop information
              </button>
            </>
          )}
        </p>
      ) : (
        <>
          <h2>{shop.storeName ?? "CANE"}</h2>
          <p>{shop.address ?? "Pickup address has not been confirmed."}</p>
          <p>
            {shop.openingHours
              ? `Opening hours: ${shop.openingHours}`
              : "Opening hours have not been confirmed."}
          </p>
          <p>{shop.pickupGuidance ?? "Please contact the shop for pickup guidance."}</p>
          {!shop.acceptingOrders ? (
            <p>
              New orders are currently paused. You can still explore products and prepare your cart.
            </p>
          ) : null}
          <p>
            {phone ? (
              <a href={phone}>{shop.support?.phone}</a>
            ) : (
              "Support phone has not been confirmed."
            )}
            {zalo ? (
              <>
                {" "}
                ·{" "}
                <a href={zalo} target="_blank" rel="noopener noreferrer">
                  Zalo
                </a>
              </>
            ) : null}
          </p>
        </>
      )}
    </section>
  );
}
