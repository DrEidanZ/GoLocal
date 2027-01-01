import { Car, Check, Hotel, Package, Search, Truck } from "lucide-react";

// What ordering means for each category. `item` is saved with the order, so an
// order keeps its type even if the place changes later. `steps` are the labels
// for the four statuses in ORDER_STATUSES.
const ORDER_TYPES = {
  Food: {
    item: "Food order",
    action: "Order",
    title: "Order Now",
    submit: "Proceed to Order",
    done: "Order Placed!",
    noun: "order",
    price: 99,
    unit: "each",
    fee: 49,
    info: { icon: Truck, title: "Delivery", text: "Current location" },
    detailsLabel: "Delivery location",
    steps: ["Placed", "Preparing", "On the way", "Delivered"],
    icons: [Check, Package, Truck, Check],
  },
  Hotels: {
    item: "Room booking",
    action: "Book",
    title: "Book a Room",
    submit: "Confirm Booking",
    done: "Booking Sent!",
    noun: "booking",
    price: 1500,
    unit: "per night",
    fee: 0,
    input: { type: "date", error: "Choose a check-in date from today onwards." },
    detailsLabel: "Check-in date",
    steps: ["Requested", "Reviewing", "Confirmed", "Ready"],
    icons: [Check, Search, Hotel, Check],
  },
  Delivery: {
    item: "Package delivery",
    action: "Send",
    title: "Send a Package",
    submit: "Request Pickup",
    done: "Pickup Requested!",
    noun: "delivery request",
    price: 99,
    unit: "per package",
    fee: 0,
    info: { icon: Package, title: "Pickup", text: "Current location" },
    input: {
      type: "text",
      placeholder: "Street, barangay, city",
      error: "Enter the delivery address.",
    },
    detailsLabel: "Deliver to",
    steps: ["Requested", "Picking up", "On the way", "Delivered"],
    icons: [Check, Package, Truck, Check],
  },
  Rides: {
    item: "Ride",
    action: "Book",
    title: "Book a Ride",
    submit: "Confirm Ride",
    done: "Ride Requested!",
    noun: "ride request",
    price: 150,
    unit: "per ride",
    fee: 0,
    maxQuantity: 1,
    info: { icon: Car, title: "Pickup", text: "Current location" },
    input: {
      type: "text",
      placeholder: "Where are you going?",
      error: "Enter your destination.",
    },
    detailsLabel: "Destination",
    steps: ["Requested", "Driver found", "On the way", "Arrived"],
    icons: [Check, Search, Car, Check],
  },
};

const ORDER_STATUSES = ["Placed", "Preparing", "On the way", "Delivered"];

export const MAX_DETAILS = 200;

export const getOrderType = (category) =>
  ORDER_TYPES[category] || ORDER_TYPES.Food;

const getTypeOfOrder = (order) =>
  Object.values(ORDER_TYPES).find(
    (type) => type.item === order.items?.[0]?.name
  ) || ORDER_TYPES.Food;

export const getUnitPrice = (place) =>
  Number(place.price) || getOrderType(place.category).price;

// Today in the user's own time zone, as YYYY-MM-DD.
export const today = () => new Date().toLocaleDateString("en-CA");

export const getStatusIndex = (status) =>
  Math.max(ORDER_STATUSES.indexOf(status), 0);

export const describeStatus = (order) =>
  getTypeOfOrder(order).steps[getStatusIndex(order.status)];

const formatDetails = (type, details) => {
  if (type.input?.type !== "date" || !details) return details;

  return new Date(`${details}T00:00`).toLocaleDateString("en-PH", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

export const normalizeOrder = (order, places) => {
  const place = places.find(
    (item) => String(item.id) === String(order.restaurantId)
  );
  const type = getTypeOfOrder(order);
  const item = (Array.isArray(order.items) && order.items[0]) || {};
  const quantity = Number(item.quantity) || 1;
  const unitPrice = Number(item.price) || type.price;

  return {
    id: order.id,
    name: order.restaurantName || place?.name || "Restaurant",
    category: place?.category || "Food",
    logo: place?.logo || "",
    type,
    item: item.name || type.item,
    quantity,
    unitPrice,
    subtotal: unitPrice * quantity,
    deliveryFee: type.fee,
    status: order.status || "Placed",
    createdAt: order.createdAt,
    details: formatDetails(type, item.details) || "Your current location",
  };
};
