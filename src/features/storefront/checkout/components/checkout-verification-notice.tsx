import { useLocale } from "@/components/storefront/locale";
import { commerceCopy } from "../../commerce-copy";
import { checkoutCopy } from "../checkout-copy";
import { localizedPath } from "@/lib/storefront-locale";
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
  const locale = useLocale();
  const copy = checkoutCopy[locale];
  const common = commerceCopy[locale];
  const phone = supportHref(support?.phone, "phone");
  const zalo = supportHref(support?.zaloUrl, "zalo");
  return (
    <div className={`${styles.notice} ${styles.stack}`}>
      <p role="status">{copy.verification.notice}</p>
      <div className={`${styles.between} ${styles.supporting}`}>
        {phone ? <a href={phone}>{common.callCane}</a> : null}
        {zalo ? (
          <a href={zalo} rel="noreferrer">
            {copy.contactZalo}
          </a>
        ) : null}
        {!phone && !zalo ? (
          <a
            href={`${localizedPath(storefrontRoutes.contact, locale)}#contact`}
            onClick={onOpenContact}
          >
            {copy.verification.contactCane}
          </a>
        ) : null}
      </div>
      <button className={styles.primary} type="button" onClick={onContinue}>
        {copy.verification.continueCheckout}
      </button>
    </div>
  );
}
