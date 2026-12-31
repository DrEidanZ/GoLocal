import { useEffect } from "react";

// Runs the callback now, on an interval, and when the tab becomes visible.
export function usePolling(callback, delay = 15000) {
  useEffect(() => {
    const runWhenVisible = () => {
      if (document.visibilityState === "visible") callback();
    };

    callback();
    const interval = setInterval(runWhenVisible, delay);
    document.addEventListener("visibilitychange", runWhenVisible);

    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", runWhenVisible);
    };
  }, [callback, delay]);
}
