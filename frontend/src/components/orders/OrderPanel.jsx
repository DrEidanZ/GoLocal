import { useState } from "react";

import { Check, Minus, Plus, X } from "lucide-react";

import { DELIVERY_FEE, getUnitPrice } from "../../lib/orders";
import { formatPrice } from "../../lib/places";
import PlaceLogo from "../ui/PlaceLogo";

const MAX_QUANTITY = 99;

const stepClass =
  "flex h-9 w-9 items-center justify-center rounded-full bg-white text-gray-700 shadow-sm transition active:scale-90 disabled:opacity-40 dark:bg-gray-700 dark:text-white";

function OrderPanel({ place, onClose, onOrder, onDone }) {
  const [quantity, setQuantity] = useState(1);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");

  const price = getUnitPrice(place);
  const subtotal = price * quantity;
  const isBusy = status !== "idle";

  const handleOrder = async () => {
    setStatus("placing");
    setError("");

    try {
      await onOrder(place, quantity);
      setStatus("placed");
      setTimeout(onDone, 1400);
    } catch (requestError) {
      setStatus("idle");
      setError(requestError.message || "Failed to place order.");
    }
  };

  return (
    <div
      className="animate-fade fixed inset-0 z-[100] flex items-end justify-center bg-gray-950/50 sm:items-center"
      onClick={isBusy ? undefined : onClose}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-label={`Order from ${place.name}`}
        onClick={(event) => event.stopPropagation()}
        className="animate-rise w-full max-w-md rounded-t-3xl bg-white p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:rounded-3xl dark:bg-gray-900"
      >
        {status === "placed" ? (
          <div className="py-10 text-center" role="status">
            <div className="animate-rise mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-500 text-white">
              <Check size={32} strokeWidth={3} />
            </div>
            <h2 className="mt-4 text-xl font-extrabold text-gray-900 dark:text-white">
              Order placed
            </h2>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Taking you to your orders…
            </p>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-3">
              <PlaceLogo place={place} />
              <h2 className="min-w-0 flex-1 truncate text-lg font-extrabold text-gray-900 dark:text-white">
                {place.name}
              </h2>
              <button
                type="button"
                onClick={onClose}
                disabled={isBusy}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 text-gray-500 disabled:opacity-40 dark:bg-gray-800 dark:text-gray-300"
                aria-label="Close order"
              >
                <X size={17} />
              </button>
            </div>

            <div className="mt-5 flex items-center justify-between rounded-2xl bg-gray-50 p-4 dark:bg-gray-800">
              <div>
                <p className="text-sm font-bold text-gray-900 dark:text-white">
                  {place.item || "Food order"}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {formatPrice(price)} each
                </p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setQuantity((value) => value - 1)}
                  disabled={isBusy || quantity <= 1}
                  className={stepClass}
                  aria-label="Fewer"
                >
                  <Minus size={16} />
                </button>
                <span
                  aria-live="polite"
                  className="w-6 text-center font-bold tabular-nums text-gray-900 dark:text-white"
                >
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((value) => value + 1)}
                  disabled={isBusy || quantity >= MAX_QUANTITY}
                  className={stepClass}
                  aria-label="More"
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>

            <dl className="mt-5 space-y-2 text-sm text-gray-600 dark:text-gray-300">
              <div className="flex justify-between">
                <dt>Subtotal</dt>
                <dd className="tabular-nums">{formatPrice(subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt>Delivery fee</dt>
                <dd className="tabular-nums">{formatPrice(DELIVERY_FEE)}</dd>
              </div>
            </dl>

            {error && (
              <p
                role="alert"
                className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-600 dark:bg-red-500/15 dark:text-red-300"
              >
                {error}
              </p>
            )}

            <button
              type="button"
              onClick={handleOrder}
              disabled={isBusy}
              className="mt-5 flex h-14 w-full items-center justify-between rounded-2xl bg-blue-600 px-5 font-bold text-white transition hover:bg-blue-700 active:scale-[0.98] disabled:opacity-70"
            >
              <span>{isBusy ? "Placing order…" : "Place order"}</span>
              <span className="tabular-nums">
                {formatPrice(subtotal + DELIVERY_FEE)}
              </span>
            </button>
          </>
        )}
      </section>
    </div>
  );
}

export default OrderPanel;
