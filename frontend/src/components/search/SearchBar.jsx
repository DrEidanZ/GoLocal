import { Search, Sparkles, X } from "lucide-react";

import { describePlace } from "../../lib/places";
import PlaceLogo from "../ui/PlaceLogo";

function SearchBar({
  search,
  setSearch,
  results,
  position,
  onSelectPlace,
  onAskAI,
}) {
  const isSearching = search.trim() !== "";

  return (
    <div className="relative z-10">
      <div className="flex h-12 items-center gap-2 rounded-2xl bg-white pl-4 pr-1.5 shadow-sm focus-within:ring-4 focus-within:ring-white/30 dark:bg-gray-900">
        <Search size={19} className="shrink-0 text-gray-400" />

        <input
          type="text"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search places"
          aria-label="Search places"
          className="h-full min-w-0 flex-1 bg-transparent text-base text-gray-900 outline-none placeholder:text-gray-400 sm:text-sm dark:text-white"
        />

        {isSearching && (
          <button
            type="button"
            onClick={() => setSearch("")}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-gray-400 transition hover:bg-gray-100 dark:hover:bg-gray-800"
            aria-label="Clear search"
          >
            <X size={16} />
          </button>
        )}

        <button
          type="button"
          onClick={onAskAI}
          className="flex h-9 shrink-0 items-center gap-1.5 rounded-xl bg-blue-50 px-3 text-sm font-bold text-blue-700 transition hover:bg-blue-100 active:scale-95 dark:bg-blue-500/15 dark:text-blue-300"
        >
          <Sparkles size={15} />
          Ask AI
        </button>
      </div>

      {isSearching && (
        <div className="animate-fade absolute inset-x-0 top-full mt-2 max-h-80 overflow-y-auto rounded-2xl bg-white p-1.5 shadow-2xl dark:bg-gray-900">
          {results.length === 0 ? (
            <p className="px-4 py-6 text-center text-sm text-gray-500 dark:text-gray-400">
              No places match “{search.trim()}”. Try Ask AI instead.
            </p>
          ) : (
            results.map((place) => (
              <button
                type="button"
                key={place.id}
                onClick={() => onSelectPlace(place)}
                className="flex w-full items-center gap-3 rounded-xl p-2.5 text-left transition hover:bg-gray-50 dark:hover:bg-gray-800"
              >
                <PlaceLogo place={place} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-bold text-gray-900 dark:text-white">
                    {place.name}
                  </span>
                  <span className="block truncate text-xs text-gray-500 dark:text-gray-400">
                    {[place.category, describePlace(place, position)]
                      .filter(Boolean)
                      .join(" · ")}
                  </span>
                </span>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}

export default SearchBar;
