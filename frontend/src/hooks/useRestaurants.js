import { useCallback, useMemo, useState } from "react";

import { API_BASE_URL } from "../lib/api";
import { normalizePlace } from "../lib/places";
import { usePolling } from "./usePolling";

export function useRestaurants() {
  const [restaurants, setRestaurants] = useState([]);
  const [status, setStatus] = useState("loading");

  const refresh = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/restaurants`);
      if (!response.ok) throw new Error("Failed to fetch restaurants.");

      const data = await response.json();
      const list = Array.isArray(data) ? data : [];

      // Keep the same reference when nothing changed so the map stays put.
      setRestaurants((current) =>
        JSON.stringify(current) === JSON.stringify(list) ? current : list
      );
      setStatus("ready");
    } catch (error) {
      console.error("Error fetching restaurants:", error);
      setStatus((current) => (current === "ready" ? current : "error"));
    }
  }, []);

  usePolling(refresh);

  const places = useMemo(
    () => restaurants.map(normalizePlace).filter((place) => place.coordinates),
    [restaurants]
  );

  return { places, status, refresh };
}
