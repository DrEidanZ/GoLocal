import { useCallback, useMemo, useState } from "react";

import { API_BASE_URL, getAuthHeaders } from "../lib/api";
import { DELIVERY_FEE, getUnitPrice, normalizeOrder } from "../lib/orders";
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

export function useOrders(places, onSessionExpired) {
  const [rawOrders, setRawOrders] = useState([]);

  const refresh = useCallback(async () => {
    try {
      const data = await request("/my");
      setRawOrders(Array.isArray(data) ? data : []);
    } catch (error) {
      if (error.status === 401 || error.status === 403) {
        onSessionExpired();
        return;
      }
      console.error("Error fetching orders:", error);
    }
  }, [onSessionExpired]);

  usePolling(refresh);

  const createOrder = async (place, quantity) => {
    const price = getUnitPrice(place);

    const { order } = await request("", {
      method: "POST",
      body: JSON.stringify({
        restaurantId: place.id,
        restaurantName: place.name,
        items: [{ name: place.item || "Food order", quantity, price }],
        total: price * quantity + DELIVERY_FEE,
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
