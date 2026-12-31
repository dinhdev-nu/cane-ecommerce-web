import Image from "next/image";
import { useState } from "react";
import { useLocale } from "@/components/storefront/locale";
import { PanelIcon } from "@/components/storefront/ui/panel-icon";
import { commerceCopy, displayAmount } from "../commerce-copy";
import { transferPayload, type BankInstructions } from "./bank-transfer";
import { CopyFields } from "./copy-fields";
import { useTransferQr } from "./hooks/use-transfer-qr";
import { Notice, PanelNote } from "./panel";
import panel from "./panel.module.css";
import styles from "./bank-card.module.css";

type BankProps = { bank: BankInstructions; reference?: boolean };

export function BankCard(props: BankProps) {
  const payload = transferPayload(props.bank);
  // Polling can replace the DTO without changing the transfer. Only reset the
  // image, manual entry and clipboard feedback when the destination changes.
  return <TransferCard key={payload ?? props.bank.transferContent} {...props} payload={payload} />;
}

function TransferCard({ bank, reference, payload }: BankProps & { payload: string | null }) {
  const locale = useLocale();
  const copy = commerceCopy[locale];
  const { card, image, onError } = useTransferQr(payload);
  const [manual, setManual] = useState(false);
  const [saveHelp, setSaveHelp] = useState(false);
  const unavailable = image === null;
  const showDetails = manual || unavailable;

  return (
    <>
      <div className={panel.card + " " + styles.bank} ref={card} data-panel-flow="bank">
        <div className={styles.body} data-panel-transfer={showDetails ? "manual" : "qr"}>
          <div className={styles.details} inert={!showDetails} data-panel-flow="">
            <CopyFields
              key={showDetails ? "active" : "inactive"}
              fields={[
                {
                  label: copy.accountNumber,
                  bankName: bank.bankName,
                  value: bank.accountNo,
                  action: copy.copyAccountNumber,
                },
                {
                  label: reference ? copy.reference : copy.transferContent,
                  value: bank.transferContent,
                  action: copy.copyTransferContent,
                },
              ]}
            />
            <div className={styles.owner}>
              <p>{copy.accountName}</p>
              <strong>{bank.accountName}</strong>
            </div>
          </div>
          {!unavailable && (
            <div className={styles.qr} inert={showDetails}>
              {image ? (
                <Image
                  unoptimized
                  src={image}
                  alt={copy.qrLabel(bank.transferContent)}
                  width={189}
                  height={189}
                  onError={onError}
                />
              ) : (
                <span className={styles.loading} aria-live="polite">
                  {copy.qrLoading}
                </span>
              )}
              <div className={styles.info}>
                <div>
                  <p>{bank.bankName}</p>
                  <strong>{bank.accountName}</strong>
                </div>
                <div>
                  <p>{reference ? copy.orderNumber : copy.transferContent}</p>
                  <strong>{bank.transferContent}</strong>
                </div>
                <a
                  className={panel.button}
                  download={`${bank.transferContent}-QR.png`}
                  href={image}
                  aria-disabled={!image}
                  onClick={(event) => {
                    if (!("download" in event.currentTarget)) {
                      event.preventDefault();
                      setSaveHelp(true);
                    }
                  }}
                >
                  <PanelIcon name="download" />
                  {copy.saveQr}
                </a>
              </div>
            </div>
          )}
          {!unavailable && (
            <button
              type="button"
              className={styles.toggle}
              onClick={() => {
                setManual(!manual);
                setSaveHelp(false);
              }}
            >
              <PanelIcon name={manual ? "qr" : "bank"} />
              {manual ? copy.viewQr : copy.bankDetails}
            </button>
          )}
        </div>
        {saveHelp && !showDetails && (
          <Notice inline icon="info">
            {copy.saveUnavailable}
          </Notice>
        )}
        <p className={styles.amount}>
          {copy.bankTotal}
          <strong>{displayAmount(bank.amountVnd, locale)}</strong>
        </p>
      </div>
      {unavailable && <PanelNote role="status">{copy.qrUnavailable}</PanelNote>}
    </>
  );
}
