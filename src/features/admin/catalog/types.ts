export type AdminSku = {
  sku: string;
  name: string;
  unitLabel: string;
  priceVnd: number;
  stockQty: number;
  isActive: boolean;
  deliveryScope: "city" | "near";
  updatedAt: string;
  updatedBy: string | null;
};
export type Movement = {
  id: string;
  sku: string;
  delta: number;
  reason: "order" | "cancel" | "delivery_return" | "restock" | "adjust";
  orderId: string | null;
  eventId: string;
  actor: string;
  note: string | null;
  createdAt: string;
};
