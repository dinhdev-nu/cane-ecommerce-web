import type { OrderDetail } from "./types";
import type { OrderAction } from "./components/order-action";
/** UX availability only. The API rechecks current permissions/state before every write/replay. */
export function availableActions(detail: OrderDetail): OrderAction[] {
  const { order, permissions } = detail;
  const actions: OrderAction[] = [];
  if (order.status === "confirmed") actions.push("prepare");
  if (order.status === "preparing")
    actions.push(order.fulfillmentMethod === "delivery" ? "ship" : "ready-for-pickup");
  if (order.status === "ready_for_pickup") actions.push("hand-over");
  if (order.status === "shipping") {
    actions.push("deliver", "delivery-issue");
    if (order.deliveryIssue) actions.push("clear-issue");
  }
  if (permissions.canCloseDeliveryIssue) actions.push("close-delivery-issue");
  if (permissions.canCancel) actions.push("cancel");
  if (
    permissions.canConfirmBank ||
    (order.paymentMethod === "cod" &&
      order.paymentStatus === "unpaid" &&
      !["awaiting_payment", "cancelled"].includes(order.status))
  )
    actions.push("confirm-payment");
  if (permissions.canResendLink) actions.push("resend-link");
  return actions;
}
