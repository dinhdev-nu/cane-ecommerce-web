/** Browser-only mock data. Production components never import fixtures. */
export const mockPrices = {
  serverTime: "2026-11-15T06:00:00Z",
  items: [
    ["cane-juice-bottle", 12000],
    ["cane-juice-cup", 15000],
    ["cane-tea", 35000],
    ["cane-candy", 45000],
    ["cane-syrup", 20000],
    ["cane-molasses", 35000],
    ["raw-cane-sugar", 70000],
    ["whole-cane-sugar", 75000],
    ["cane-vinegar", 25000],
  ].map(([sku, priceVnd], index) => ({
    sku,
    priceVnd,
    availability: ["paused", "out", "low", "in_stock"][index % 4],
    deliveryScope: sku === "cane-juice-cup" ? "near" : "city",
  })),
};
export const mockShop = {
  storeName: "MOCK browser shop",
  address: null,
  openingHours: null,
  pickupGuidance: null,
  acceptingOrders: false,
  enabledPaymentMethods: [],
  bankConfirmationMode: "manual",
  deliveryEnabled: false,
  shippingFeeVnd: null,
  freeShipThresholdVnd: null,
  maxQtyPerSku: 99,
  deliveryZones: [],
  support: null,
};
