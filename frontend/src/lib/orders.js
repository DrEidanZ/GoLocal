export const DELIVERY_FEE = 49;
export const DEFAULT_PRICE = 99;
export const ORDER_STATUSES = [
  "Placed",
  "Preparing",
  "On the way",
  "Delivered",
];

export const getUnitPrice = (place) => Number(place.price) || DEFAULT_PRICE;

export const normalizeOrder = (order, places) => {
  const place = places.find(
    (item) => String(item.id) === String(order.restaurantId)
  );
  const item = (Array.isArray(order.items) && order.items[0]) || {};
  const quantity = Number(item.quantity) || 1;
  const unitPrice = Number(item.price) || DEFAULT_PRICE;
  const subtotal = unitPrice * quantity;
  const total = Number(order.total);

  return {
    id: order.id,
    name: order.restaurantName || place?.name || "Restaurant",
    category: place?.category || "Food",
    logo: place?.logo || "",
    item: item.name || "Food order",
    quantity,
    unitPrice,
    subtotal,
    deliveryFee: DELIVERY_FEE,
    total: Number.isFinite(total) ? total : subtotal + DELIVERY_FEE,
    status: order.status || "Placed",
    createdAt: order.createdAt,
    address: order.address || "",
  };
};
