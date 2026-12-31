import { Heart, Map, ShoppingBag, X } from "lucide-react";

import { describePlace, directionsUrl } from "../../lib/places";
import PlaceLogo from "../ui/PlaceLogo";

const actionClass =
  "flex flex-1 items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-white shadow-sm transition active:scale-95";

function PlaceCard({
  place,
  cardPosition,
  userPosition,
  isSaved,
  onClose,
  onSave,
  onOrder,
}) {
  const canOrder = place.category === "Food";

  return (
    <div
      className="pointer-events-none absolute z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-full"
      style={{ left: cardPosition.x, top: cardPosition.y - 42 }}
    >
      <div className="animate-fade pointer-events-auto relative overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-2xl dark:border-gray-800 dark:bg-gray-900">
        <div className="relative p-4">
          <button
            type="button"
            onClick={onClose}
            className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 text-gray-600 transition hover:bg-gray-200 active:scale-90 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
            aria-label="Close"
          >
            <X size={17} />
          </button>

          <div className="flex items-center gap-3 pr-10">
            <PlaceLogo place={place} size="md" />
            <div className="min-w-0">
              <h2 className="truncate text-lg font-bold text-gray-900 dark:text-white">
                {place.name}
              </h2>
              <div className="mt-0.5 flex items-center gap-1.5">
                <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                  {place.category}
                </span>
                <span className="text-gray-300 dark:text-gray-600">•</span>
                <span className="text-xs font-semibold text-gray-600 dark:text-gray-300">
                  {describePlace(place, userPosition) || "Price not listed"}
                </span>
              </div>
            </div>
          </div>

          <p className="mt-3 text-sm leading-5 text-gray-600 dark:text-gray-300">
            {place.description}
          </p>

          <div className="mt-4 flex gap-2">
            <button
              type="button"
              onClick={() =>
                window.open(directionsUrl(place.coordinates), "_blank", "noopener")
              }
              className={`${actionClass} bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600`}
            >
              <Map size={17} />
              Directions
            </button>
            <button
              type="button"
              onClick={onOrder}
              disabled={!canOrder}
              title={canOrder ? undefined : "Only food places take orders"}
              className={`${actionClass} bg-gradient-to-r from-green-600 to-emerald-500 hover:from-green-700 hover:to-emerald-600 disabled:cursor-not-allowed disabled:opacity-35 disabled:grayscale`}
            >
              <ShoppingBag size={17} />
              Order
            </button>
            <button
              type="button"
              onClick={onSave}
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition-all active:scale-90 ${
                isSaved
                  ? "border-red-200 bg-red-50 text-red-500 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-400"
                  : "border-gray-200 bg-white text-gray-600 hover:border-red-200 hover:text-red-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300"
              }`}
              aria-label={isSaved ? "Unsave place" : "Save place"}
            >
              <Heart size={18} fill={isSaved ? "currentColor" : "none"} />
            </button>
          </div>
        </div>
      </div>

      {/* Short enough to point at the pin without covering its logo. */}
      <div className="absolute left-1/2 top-full h-0 w-0 -translate-x-1/2 border-x-[10px] border-t-[8px] border-x-transparent border-t-white dark:border-t-gray-900" />
    </div>
  );
}

export default PlaceCard;
