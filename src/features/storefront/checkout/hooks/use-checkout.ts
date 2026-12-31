"use client";
import { useLocale, useLocaleDraft } from "@/components/storefront/locale";
import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useCartActions, useCartStore } from "../../cart/cart-provider";
import type { CartState } from "../../cart/types";
import { useShop } from "../../shop/hooks/use-shop";
import { pricesKey } from "../../catalog/prices-api";
import { checkoutError, placeOrder, type CheckoutError } from "../api";
import { emptyForm, orderRequest, quoteInput, validateDetails } from "../form";
import {
  needsOrderVerification,
  setOrderVerificationRequired,
  useOrderVerificationRequired,
} from "../order-verification";
import type { CheckoutForm, OrderRequest, OrderResult, Quote } from "../types";
import { useCheckoutQuote } from "./use-checkout-quote";

type PendingOrder = {
  body: OrderRequest;
  key: string;
  purchased: CartState;
  quote: Quote;
  signature: string;
};

/** Mounted with the shared overlay: closing/reopening does not discard an ambiguous order request. */
export function useCheckout(open: boolean, exiting: boolean) {
  const locale = useLocale();
  const lines = useCartStore((s) => s.lines);
  const { consumePurchased, refresh } = useCartActions();
  const client = useQueryClient();
  const shop = useShop();
  const { refetch } = shop;
  useEffect(() => {
    if (open) void refetch({ cancelRefetch: false });
  }, [open, refetch]);
  const [form, setForm] = useState<CheckoutForm>(emptyForm);
  const [step, setStep] = useState<"details" | "checking" | "review">("details");
  const [result, setResult] = useState<OrderResult | null>(null);
  // Keep the receipt through the exit animation, never into the next checkout.
  if (result && !open && !exiting) setResult(null);
  const [error, setError] = useState<CheckoutError | null>(null);
  const [pending, setPending] = useState<PendingOrder | null>(null);
  const hasDetails =
    form.name || form.phone || form.email || form.note || form.line1 || form.wardCode;
  useLocaleDraft(pending ? "pending" : hasDetails ? "checkout" : null);
  const pendingRef = useRef<PendingOrder | null>(null);
  const verificationRequired = useOrderVerificationRequired() && !pending;
  const sendingRef = useRef(false);
  const [sending, setSending] = useState(false);
  const [paymentPreview, setPaymentPreview] = useState<{ quote: Quote; lines: CartState } | null>(
    null,
  );
  const [retrySeconds, setRetrySeconds] = useState(0);
  const attempt = useRef<{ business: string; key: string } | null>(null);
  const [changed, setChanged] = useState<{
    signature: string;
    quote: Quote;
    previousTotal: number;
    previousItems: Quote["items"];
  } | null>(null);
  const input = quoteInput(form, lines);
  const signature = JSON.stringify(input);
  const detailsErrors = validateDetails(form, locale);
  const validDetails = Object.keys(detailsErrors).length === 0;
  const quoteQuery = useCheckoutQuote(
    input,
    open &&
      step !== "details" &&
      !pending &&
      !verificationRequired &&
      !result &&
      !shop.isError &&
      !shop.isFetching,
  );
  const changedQuote = changed?.signature === signature ? changed.quote : null;
  const quote = changedQuote ?? quoteQuery.data;
  // Amounts shown while changing payment never authorize a submission.
  if (
    paymentPreview &&
    (paymentPreview.lines !== lines || (open && (!quoteQuery.pending || quote)))
  ) {
    setPaymentPreview(null);
  }
  // Keep the editable form in place until this request has something to show.
  if (open && step === "review" && !pending && !lines.length) {
    setStep("details");
  } else if (step === "checking" && open && !shop.isFetching && !quoteQuery.pending) {
    setStep(input && !shop.isError ? "review" : "details");
  }
  useEffect(() => {
    if (retrySeconds <= 0) return;
    const timer = setTimeout(() => setRetrySeconds((n) => Math.max(0, n - 1)), 1000);
    return () => clearTimeout(timer);
  }, [retrySeconds]);
  useEffect(() => {
    if (!pending) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [pending]);
  function update<K extends keyof CheckoutForm>(key: K, value: CheckoutForm[K]) {
    if (pendingRef.current) return;
    if (step === "checking") setStep("details");
    if (key === "paymentMethod" && value !== form.paymentMethod && quote?.canSubmit) {
      setPaymentPreview({ quote, lines });
    }
    setForm((current) => ({ ...current, [key]: value }));
    setError(null);
  }
  async function submit() {
    if (sendingRef.current || retrySeconds > 0) return;
    let request = pendingRef.current;
    if (!request) {
      if (
        needsOrderVerification() ||
        !input ||
        !quote?.canSubmit ||
        quote.totalVnd === null ||
        !validDetails ||
        shop.isError ||
        shop.isFetching ||
        refresh() !== lines
      )
        return;
      const body = orderRequest(form, input, quote.totalVnd);
      const business = JSON.stringify({ ...body, expectedTotalVnd: undefined });
      const key =
        attempt.current?.business === business ? attempt.current.key : crypto.randomUUID();
      attempt.current = { business, key };
      request = { body, key, purchased: lines.map((l) => ({ ...l })), quote, signature };
      pendingRef.current = request;
      setPending(request);
    }
    sendingRef.current = true;
    setSending(true);
    setError(null);
    setOrderVerificationRequired(true);
    try {
      const created = await placeOrder(request.body, request.key);
      consumePurchased(request.purchased);
      setOrderVerificationRequired(false);
      setResult(created);
      attempt.current = null;
      setStep("details");
      setForm(emptyForm());
      setChanged(null);
      pendingRef.current = null;
      setPending(null);
      void client.invalidateQueries({ queryKey: pricesKey });
    } catch (failure) {
      const rejected = checkoutError(failure);
      setError(rejected);
      setRetrySeconds(rejected.retryAfter);
      // These are definitive rejections, not an unknown commit. Never change a key after a timeout/503.
      const definitive =
        [400, 403, 409, 422].includes(rejected.status) &&
        !["REQUEST_IN_PROGRESS", "IDEMPOTENCY_MISMATCH"].includes(rejected.code);
      if (definitive) {
        setOrderVerificationRequired(false);
        pendingRef.current = null;
        setPending(null);
        // A retry resends the original order even if the cart was edited while closed.
        if (rejected.quote && request.signature === signature)
          setChanged({
            signature: request.signature,
            quote: rejected.quote,
            previousTotal: request.body.expectedTotalVnd,
            previousItems: request.quote.items,
          });
        else setChanged(null);
      }
    } finally {
      sendingRef.current = false;
      setSending(false);
    }
  }
  function acknowledgeVerification() {
    if (!pendingRef.current) setOrderVerificationRequired(false);
  }
  return {
    form,
    update,
    step,
    setStep,
    result,
    error,
    pending,
    verificationRequired,
    acknowledgeVerification,
    sending,
    retrySeconds,
    shop,
    detailsErrors,
    validDetails,
    hasItems: lines.length > 0,
    quote,
    displayQuote:
      pending?.quote ??
      quote ??
      paymentPreview?.quote ??
      (shop.isError ? undefined : quoteQuery.preview),
    quoteQuery,
    changed: changedQuote !== null,
    previousQuote: changedQuote ? changed : null,
    submit,
    restart: () => setResult(null),
  };
}
