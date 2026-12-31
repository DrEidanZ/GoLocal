import { Heart, Navigation, ShoppingBag, X } from "lucide-react";

import { describePlace, directionsUrl } from "../../lib/places";
import PlaceLogo from "../ui/PlaceLogo";

function PlaceCard({ place, position, isSaved, onClose, onSave, onOrder }) {
  const details = [place.category, describePlace(place, position)]
    .filter(Boolean)
    .join(" · ");
  const canOrder = place.category === "Food";

  return (
    <section
      key={place.id}
      aria-label={place.name}
      className="animate-rise mx-3 mb-3 rounded-3xl bg-white p-4 shadow-2xl md:mx-0 dark:bg-gray-900"
    >
      <div className="flex items-start gap-3">
        <PlaceLogo place={place} size="md" />

        <div className="min-w-0 flex-1 pt-1">
          <h2 className="truncate text-lg font-extrabold tracking-tight text-gray-900 dark:text-white">
            {place.name}
          </h2>
          <p className="truncate text-sm font-medium text-gray-500 dark:text-gray-400">
            {details}
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-500 transition hover:bg-gray-200 active:scale-90 dark:bg-gray-800 dark:text-gray-300"
          aria-label="Close"
        >
          <X size={17} />
        </button>
      </div>

      {place.description && (
        <p className="mt-3 text-sm leading-6 text-gray-600 dark:text-gray-300">
          {place.description}
        </p>
      )}

      <div className="mt-4 flex gap-2">
        {canOrder && (
          <button
            type="button"
            onClick={onOrder}
            className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 text-sm font-bold text-white transition hover:bg-blue-700 active:scale-95"
          >
            <ShoppingBag size={17} />
            Order
          </button>
        )}

        <a
          href={directionsUrl(place.coordinates)}
          target="_blank"
          rel="noreferrer"
          className={`flex h-12 flex-1 items-center justify-center gap-2 rounded-xl text-sm font-bold transition active:scale-95 ${
            canOrder
              ? "bg-blue-50 text-blue-700 hover:bg-blue-100 dark:bg-blue-500/15 dark:text-blue-300"
              : "bg-blue-600 text-white hover:bg-blue-700"
          }`}
        >
          <Navigation size={17} />
          Directions
        </a>

        <button
          type="button"
          onClick={onSave}
          aria-label={isSaved ? "Unsave place" : "Save place"}
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl transition active:scale-95 ${
            isSaved
              ? "bg-red-50 text-red-500 dark:bg-red-500/15"
              : "bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300"
          }`}
        >
          <Heart size={19} fill={isSaved ? "currentColor" : "none"} />
        </button>
      </div>
    </section>
  );
}

export default PlaceCard;
