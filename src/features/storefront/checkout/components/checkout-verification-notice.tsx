import { storefrontRoutes } from "@/constants/storefront-navigation";
import { supportHref, type Shop } from "../../shop/schema";
import styles from "./checkout-dialog.module.css";

export function CheckoutVerificationNotice({
  support,
  onContinue,
  onOpenContact,
}: {
  support: Shop["support"] | undefined;
  onContinue: () => void;
  onOpenContact: () => void;
}) {
  const phone = supportHref(support?.phone, "phone");
  const zalo = supportHref(support?.zaloUrl, "zalo");
  return (
    <div className={`${styles.notice} ${styles.stack}`}>
      <p role="status">
        We couldn’t confirm the result of your previous order. Check your confirmation email or
        contact CANE to verify whether it was received before placing another order.
      </p>
      <div className={`${styles.between} ${styles.supporting}`}>
        {phone ? <a href={phone}>Call CANE</a> : null}
        {zalo ? (
          <a href={zalo} rel="noreferrer">
            Contact on Zalo
          </a>
        ) : null}
        {!phone && !zalo ? (
          <a href={`${storefrontRoutes.contact}#contact`} onClick={onOpenContact}>
            Contact CANE
          </a>
        ) : null}
      </div>
      <button className={styles.primary} type="button" onClick={onContinue}>
        I’VE CHECKED · CONTINUE TO CHECKOUT
      </button>
    </div>
  );
}
