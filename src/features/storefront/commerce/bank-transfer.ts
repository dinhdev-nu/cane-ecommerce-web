import { isVnd } from "@/lib/money";
import type { OrderResult } from "../checkout/types";

export type BankInstructions = NonNullable<OrderResult["bankInstructions"]>;

export function isAwaitingTransfer(order: Pick<OrderResult["order"], "status" | "paymentStatus">) {
  return order.status === "awaiting_payment" && order.paymentStatus === "unpaid";
}

// The order snapshot may use a BIN directly. Only translate known bank codes,
// never infer the destination from a display name or today's shop settings.
function bankBin(code: string) {
  const value = code.trim().toUpperCase();
  if (value === "ICB" || value === "VIETINBANK") return "970415";
  return /^9704\d{2}$/.test(value) ? value : null;
}

// All fields below are bounded ASCII values, so string and byte lengths agree.
function field(id: string, value: string) {
  return id + String(value.length).padStart(2, "0") + value;
}

function checksum(value: string) {
  let crc = 0xffff;
  for (let i = 0; i < value.length; i++) {
    crc ^= value.charCodeAt(i) << 8;
    for (let bit = 0; bit < 8; bit++) {
      crc = ((crc << 1) ^ (crc & 0x8000 ? 0x1021 : 0)) & 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

// NAPAS QR IBFT to an account. parseOrderResult has already matched the
// reference and amount against this order for checkout and guest order views.
export function transferPayload(bank: BankInstructions) {
  const bin = bankBin(bank.bankCode);
  const { accountNo, amountVnd, transferContent } = bank;
  if (
    !bin ||
    !/^\d{1,19}$/.test(accountNo) ||
    !isVnd(amountVnd, true) ||
    amountVnd > 9_999_999_999_999 ||
    !/^CANE[A-Z0-9]{6}$/.test(transferContent)
  )
    return null;

  const recipient = field("00", bin) + field("01", accountNo);
  const network = field("00", "A000000727") + field("01", recipient) + field("02", "QRIBFTTA");
  const data =
    field("00", "01") +
    field("01", "12") +
    field("38", network) +
    field("53", "704") +
    field("54", String(amountVnd)) +
    field("58", "VN") +
    field("62", field("08", transferContent)) +
    "6304";
  return data + checksum(data);
}
