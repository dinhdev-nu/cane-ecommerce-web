import { useSyncExternalStore } from "react";

const verificationKey = "cane-checkout-order-verification:v1";

export function needsOrderVerification(): boolean {
  try {
    return window.sessionStorage.getItem(verificationKey) === "1";
  } catch {
    return false;
  }
}

export function setOrderVerificationRequired(required: boolean) {
  try {
    if (required) window.sessionStorage.setItem(verificationKey, "1");
    else window.sessionStorage.removeItem(verificationKey);
  } catch {
    // In-page retry still works when browser storage is unavailable.
    return;
  }
  // The native storage event does not notify the document that wrote the flag.
  window.dispatchEvent(new Event(verificationKey));
}

function subscribe(listener: () => void) {
  window.addEventListener(verificationKey, listener);
  return () => window.removeEventListener(verificationKey, listener);
}

export function useOrderVerificationRequired() {
  return useSyncExternalStore(subscribe, needsOrderVerification, () => false);
}
