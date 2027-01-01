import { useCallback, useMemo, useRef, useState } from "react";

import { API_BASE_URL, getAuthHeaders } from "../lib/api";
import { getOrderType, getUnitPrice, normalizeOrder } from "../lib/orders";
import { usePolling } from "./usePolling";

const request = async (path, options = {}) => {
  const response = await fetch(`${API_BASE_URL}/api/orders${path}`, {
    ...options,
    headers: getAuthHeaders(
      options.body ? { "Content-Type": "application/json" } : {}
    ),
  });
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data.message || "Something went wrong.");
    error.status = response.status;
    throw error;
  }

  return data;
};

export function useOrders(places, { onSessionExpired, onStatusChange }) {
  const [rawOrders, setRawOrders] = useState([]);
  const knownStatuses = useRef(new Map());

  const refresh = useCallback(async () => {
    try {
      const data = await request("/my");
      const list = Array.isArray(data) ? data : [];

      list.forEach((order) => {
        const known = knownStatuses.current.get(order.id);
        if (known && known !== order.status) onStatusChange(order);
        knownStatuses.current.set(order.id, order.status);
      });
      setRawOrders(list);
    } catch (error) {
      if (error.status === 401 || error.status === 403) {
        onSessionExpired();
        return;
      }
      console.error("Error fetching orders:", error);
    }
  }, [onSessionExpired, onStatusChange]);

  usePolling(refresh);

  const createOrder = async (place, quantity, details) => {
    const type = getOrderType(place.category);
    const price = getUnitPrice(place);

    const { order } = await request("", {
      method: "POST",
      body: JSON.stringify({
        restaurantId: place.id,
        restaurantName: place.name,
        items: [{ name: type.item, quantity, price, details }],
        total: price * quantity + type.fee,
      }),
    });

    setRawOrders((current) => [order, ...current]);
    return order;
  };

  const removeOrder = async (orderId) => {
    await request(`/${orderId}`, { method: "DELETE" });
    setRawOrders((current) => current.filter((order) => order.id !== orderId));
  };

  const orders = useMemo(
    () => rawOrders.map((order) => normalizeOrder(order, places)),
    [rawOrders, places]
  );

  return { orders, createOrder, removeOrder };
}
