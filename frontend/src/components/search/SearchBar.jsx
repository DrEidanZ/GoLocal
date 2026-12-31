import { Search, X } from "lucide-react";

import { describePlace } from "../../lib/places";
import PlaceLogo from "../ui/PlaceLogo";

const dropdownClass =
  "animate-fade absolute left-0 right-0 top-full z-50 mt-2 rounded-2xl border border-gray-100 bg-white shadow-xl dark:border-gray-800 dark:bg-gray-900";

function SearchBar({
  search,
  setSearch,
  results = [],
  position,
  onSelectPlace,
}) {
  const hasQuery = Boolean(search.trim());

  const handleKeyDown = (event) => {
    if (event.key === "Escape") setSearch("");
    if (event.key === "Enter" && results.length > 0) onSelectPlace(results[0]);
  };

  return (
    <div className="relative w-full">
      <div className="flex items-center gap-2 rounded-2xl border border-gray-100 bg-white px-4 py-3 shadow-lg transition focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-inset focus-within:ring-blue-500/20 dark:border-gray-800 dark:bg-gray-900">
        <Search
          size={20}
          strokeWidth={2.2}
          className={`shrink-0 transition ${
            hasQuery ? "text-blue-500" : "text-gray-400 dark:text-gray-500"
          }`}
        />
        <input
          type="text"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Search places, restaurants, hotels..."
          aria-label="Search places"
          className="min-w-0 flex-1 bg-transparent text-sm text-gray-800 outline-none placeholder:text-gray-500 dark:text-gray-100 dark:placeholder:text-gray-400"
        />
        {/* Absolute so the bar doesn't grow when it appears. */}
        {search && (
          <button
            type="button"
            onClick={() => setSearch("")}
            className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-gray-100 text-gray-500 transition hover:bg-gray-200 active:scale-90 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700"
            aria-label="Clear search"
          >
            <X size={15} />
          </button>
        )}
      </div>

      {hasQuery && results.length > 0 && (
        <div className={`${dropdownClass} overflow-hidden`}>
          <div className="max-h-72 overflow-y-auto">
            {results.map((place) => (
              <button
                key={place.id}
                type="button"
                onClick={() => onSelectPlace(place)}
                className="flex w-full items-center gap-3 border-b border-gray-100 px-4 py-3 text-left transition last:border-b-0 hover:bg-blue-50/60 active:bg-gray-100 dark:border-gray-800 dark:hover:bg-gray-800"
              >
                <PlaceLogo place={place} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-gray-900 dark:text-white">
                    {place.name}
                  </span>
                  <span className="mt-1 block truncate text-xs text-gray-500 dark:text-gray-400">
                    {[place.category, describePlace(place, position)]
                      .filter(Boolean)
                      .join(" • ")}
                  </span>
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {hasQuery && results.length === 0 && (
        <div className={`${dropdownClass} px-4 py-5 text-center`}>
          <Search
            size={24}
            className="mx-auto text-gray-300 dark:text-gray-600"
          />
          <p className="mt-2 text-sm font-semibold text-gray-700 dark:text-gray-200">
            No places found
          </p>
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            Try another word, or ask GoLocal AI.
          </p>
        </div>
      )}
    </div>
  );
}

export default SearchBar;
