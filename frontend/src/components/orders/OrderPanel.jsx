import { useEffect, useState } from "react";

import { Check, Minus, Plus, ShoppingBag, X } from "lucide-react";

import {
  getOrderType,
  getUnitPrice,
  MAX_DETAILS,
  today,
} from "../../lib/orders";
import { formatPrice } from "../../lib/places";

const MAX_QUANTITY = 20;

function OrderPanel({ place, onClose, onOrder, onDone }) {
  const type = getOrderType(place.category);
  const isDate = type.input?.type === "date";

  const [quantity, setQuantity] = useState(1);
  const [details, setDetails] = useState(isDate ? today() : "");
  const [status, setStatus] = useState("editing");
  const [error, setError] = useState("");

  const price = getUnitPrice(place);
  const subtotal = price * quantity;
  const maxQuantity = type.maxQuantity || MAX_QUANTITY;
  const InfoIcon = type.info?.icon;
  const isPlacing = status === "placing";
  const isPlaced = status === "placed";

  useEffect(() => {
    if (!isPlaced) return undefined;

    const timer = setTimeout(onDone, 1800);
    return () => clearTimeout(timer);
    // Runs once, when the order is accepted.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaced]);

  const handleOrder = async () => {
    const value = details.trim();

    if (type.input && (!value || (isDate && value < today()))) {
      setError(type.input.error);
      return;
    }

    setError("");
    setStatus("placing");

    try {
      await onOrder(place, quantity, value);
      setStatus("placed");
    } catch (orderError) {
      setStatus("editing");
      setError(
        orderError instanceof TypeError
          ? `Can't reach GoLocal right now. Your ${type.noun} was not placed.`
          : orderError.message
      );
    }
  };

  return (
    <div className="animate-fade fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-3 dark:bg-black/60">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`${type.title}: ${place.name}`}
        className="w-full max-w-sm overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-gray-900"
      >
        <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3 dark:border-gray-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-500 dark:bg-blue-950/40 dark:text-blue-400">
              <ShoppingBag size={18} />
            </div>
            <div>
              <h2 className="text-sm font-bold text-gray-900 dark:text-white">
                {type.title}
              </h2>
              <p className="max-w-40 truncate text-xs text-gray-500 dark:text-gray-400">
                {place.name}
              </p>
            </div>
          </div>

          {status === "editing" && (
            <button
              type="button"
              onClick={onClose}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 text-gray-500 transition duration-150 hover:bg-gray-200 active:scale-90 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700"
              aria-label="Close order"
            >
              <X size={16} />
            </button>
          )}
        </div>

        {isPlaced ? (
          <div className="animate-rise flex flex-col items-center justify-center px-5 py-10 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-green-600 ring-4 ring-green-500/20 dark:bg-green-950/40 dark:text-green-400">
              <Check size={30} strokeWidth={3} />
            </div>
            <h2 className="mt-4 text-lg font-bold text-gray-900 dark:text-white">
              {type.done}
            </h2>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              {place.name} received your {type.noun}.
            </p>
          </div>
        ) : (
          <div className="p-4">
            <div className="flex items-center justify-between gap-3 rounded-xl bg-gray-50 px-3 py-3 dark:bg-gray-800">
              <div className="min-w-0">
                <h3 className="truncate text-sm font-bold text-gray-900 dark:text-white">
                  {type.item}
                </h3>
                <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                  {formatPrice(price)} {type.unit}
                  {!Number(place.price) && " (sample price)"}
                </p>
              </div>

              {maxQuantity > 1 && (
                <div className="flex shrink-0 items-center gap-1 rounded-xl border border-gray-200 bg-white p-1 shadow-sm dark:border-gray-700 dark:bg-gray-900">
                  <button
                    type="button"
                    onClick={() => setQuantity((value) => value - 1)}
                    disabled={isPlacing || quantity <= 1}
                    className="flex h-7 w-7 items-center justify-center rounded-lg text-gray-600 transition duration-150 hover:bg-gray-100 active:scale-90 disabled:opacity-30 dark:text-gray-300 dark:hover:bg-gray-800"
                    aria-label="Decrease quantity"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="w-6 text-center text-sm font-bold text-gray-900 dark:text-white">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((value) => value + 1)}
                    disabled={isPlacing || quantity >= maxQuantity}
                    className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600 text-white transition duration-150 hover:bg-blue-700 active:scale-90 disabled:opacity-30"
                    aria-label="Increase quantity"
                  >
                    <Plus size={14} />
                  </button>
                </div>
              )}
            </div>

            {type.info && (
              <div className="mt-3 flex items-center gap-2.5 rounded-xl bg-blue-50 px-3 py-2.5 dark:bg-blue-950/40">
                <InfoIcon size={16} className="shrink-0 text-blue-500" />
                <div>
                  <p className="text-xs font-semibold text-gray-800 dark:text-gray-200">
                    {type.info.title}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {type.info.text}
                  </p>
                </div>
              </div>
            )}

            {type.input && (
              <label className="mt-3 block">
                <span className="text-xs font-semibold text-gray-800 dark:text-gray-200">
                  {type.detailsLabel}
                </span>
                <input
                  type={type.input.type}
                  value={details}
                  onChange={(event) => {
                    setDetails(event.target.value);
                    setError("");
                  }}
                  min={isDate ? today() : undefined}
                  maxLength={isDate ? undefined : MAX_DETAILS}
                  placeholder={type.input.placeholder}
                  disabled={isPlacing}
                  className="mt-1.5 w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-base text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:[color-scheme:dark]"
                />
              </label>
            )}

            <div className="mt-4 space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-gray-500 dark:text-gray-400">
                  Subtotal
                </span>
                <span className="font-medium text-gray-800 dark:text-gray-200">
                  {formatPrice(subtotal)}
                </span>
              </div>
              {type.fee > 0 && (
                <div className="flex justify-between text-xs">
                  <span className="text-gray-500 dark:text-gray-400">
                    Delivery
                  </span>
                  <span className="font-medium text-gray-800 dark:text-gray-200">
                    {formatPrice(type.fee)}
                  </span>
                </div>
              )}
              <div className="flex items-center justify-between border-t border-gray-100 pt-2.5 dark:border-gray-800">
                <span className="text-sm font-bold text-gray-900 dark:text-white">
                  Total
                </span>
                <span className="text-lg font-extrabold text-blue-600 dark:text-blue-400">
                  {formatPrice(subtotal + type.fee)}
                </span>
              </div>
            </div>

            {error && (
              <p
                role="alert"
                className="mt-3 rounded-xl bg-red-50 px-3 py-2.5 text-xs font-medium text-red-600 dark:bg-red-950/30 dark:text-red-400"
              >
                {error}
              </p>
            )}

            <button
              type="button"
              onClick={handleOrder}
              disabled={isPlacing}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 px-4 py-3 text-sm font-bold text-white shadow-md shadow-blue-500/25 transition duration-200 hover:from-blue-700 hover:to-blue-600 active:scale-95 disabled:cursor-wait"
            >
              {isPlacing ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  Please wait...
                </>
              ) : (
                <>
                  <ShoppingBag size={17} />
                  {type.submit}
                </>
              )}
            </button>

            {!isPlacing && (
              <button
                type="button"
                onClick={onClose}
                className="mt-1 w-full rounded-xl px-4 py-2 text-xs font-semibold text-gray-500 transition duration-150 hover:bg-gray-50 active:scale-95 dark:text-gray-400 dark:hover:bg-gray-800"
              >
                Cancel
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default OrderPanel;
