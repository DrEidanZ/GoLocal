import { Heart } from "lucide-react";

import { describePlace, getCategory } from "../../lib/places";

// A swipeable row on phones, a scrolling column in the desktop side panel.
const listClass =
  "no-scrollbar flex snap-x gap-3 overflow-x-auto px-4 pb-3 md:min-h-0 md:flex-1 md:flex-col md:overflow-y-auto md:px-3";

function PlaceList({
  category,
  places,
  status,
  position,
  savedIds,
  onSelect,
  onToggleSaved,
}) {
  const { heading, icon: Icon, art } = getCategory(category);

  return (
    <section className="flex min-h-0 flex-col md:max-h-full md:rounded-3xl md:bg-white md:pt-4 md:shadow-xl md:dark:bg-gray-900">
      <div className="mb-2 flex px-4">
        <h2 className="rounded-full bg-white px-3.5 py-1.5 text-sm font-extrabold text-gray-900 shadow-md md:bg-transparent md:px-0 md:py-0 md:text-base md:shadow-none dark:bg-gray-900 dark:text-white">
          {heading}
          {places.length > 0 && (
            <span className="ml-1.5 font-semibold text-gray-400">
              {places.length}
            </span>
          )}
        </h2>
      </div>

      {places.length === 0 ? (
        <p className="mx-4 mb-3 rounded-2xl bg-white px-4 py-6 text-center text-sm text-gray-500 shadow-md md:shadow-none dark:bg-gray-900 dark:text-gray-400">
          {status === "loading" && "Loading places…"}
          {status === "error" &&
            "We couldn't load places. Check your connection; we'll keep trying."}
          {status === "ready" && "No places here yet. Try another category."}
        </p>
      ) : (
        <ul className={listClass}>
          {places.map((place) => {
            const isSaved = savedIds.has(place.id);
            const details = describePlace(place, position);

            return (
              <li
                key={place.id}
                className="relative w-56 shrink-0 snap-start scroll-ml-4 md:w-full"
              >
                <button
                  type="button"
                  onClick={() => onSelect(place)}
                  className="flex h-full w-full flex-col overflow-hidden rounded-2xl bg-white text-left shadow-md transition hover:shadow-lg active:scale-[0.98] md:flex-row md:border md:border-gray-100 md:shadow-none dark:bg-gray-900 md:dark:border-gray-800"
                >
                  <span
                    className={`flex h-16 w-full shrink-0 items-center justify-center bg-gradient-to-br text-white md:h-auto md:w-20 ${art}`}
                  >
                    {place.logo ? (
                      <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-white p-1.5">
                        <img
                          src={place.logo}
                          alt=""
                          className="max-h-full max-w-full object-contain"
                        />
                      </span>
                    ) : (
                      <Icon size={26} strokeWidth={2} />
                    )}
                  </span>

                  <span className="min-w-0 p-3 md:pr-12">
                    <span className="block truncate text-sm font-bold text-gray-900 dark:text-white">
                      {place.name}
                    </span>
                    <span className="mt-0.5 line-clamp-2 text-xs leading-4 text-gray-500 dark:text-gray-400">
                      {place.description || place.category}
                    </span>
                    {details && (
                      <span className="mt-1 block text-xs font-semibold text-blue-600 dark:text-blue-400">
                        {details}
                      </span>
                    )}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onToggleSaved(place)}
                  aria-label={isSaved ? `Unsave ${place.name}` : `Save ${place.name}`}
                  className={`absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 shadow-sm transition active:scale-90 dark:bg-gray-800 ${
                    isSaved ? "text-red-500" : "text-gray-500 dark:text-gray-300"
                  }`}
                >
                  <Heart size={16} fill={isSaved ? "currentColor" : "none"} />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export default PlaceList;
