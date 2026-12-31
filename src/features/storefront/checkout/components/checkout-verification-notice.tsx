import { useLocale } from "@/components/storefront/locale";

import { checkoutCopy } from "../checkout-copy";
import { localizedPath } from "@/lib/storefront-locale";
import { storefrontRoutes } from "@/constants/storefront-navigation";
import { Notice } from "../../commerce/panel";
import { ContactLinks } from "../../commerce/order-summary";
import panel from "../../commerce/panel.module.css";
import { type Shop } from "../../shop/schema";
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

  return (
    <div className={styles.verification}>
      <Notice title={copy.verifyHelp}>{copy.verification.notice}</Notice>
      <ContactLinks
        support={support}
        fallback={
          <a
            href={`${localizedPath(storefrontRoutes.contact, locale)}#contact`}
            onClick={onOpenContact}
          >
            {copy.verification.contactCane}
          </a>
        }
      />
      <button className={panel.primary} type="button" onClick={onContinue}>
        {copy.verification.continueCheckout}
      </button>
    </div>
  );
}
