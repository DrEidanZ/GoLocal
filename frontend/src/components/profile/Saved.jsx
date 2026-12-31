import { Heart } from "lucide-react";

import { describePlace } from "../../lib/places";
import { EmptyState, Page } from "../ui/Page";
import PlaceLogo from "../ui/PlaceLogo";

function Saved({ places, position, onExplore, onSelect, onRemove }) {
  return (
    <Page title="Saved places" subtitle="Your favorites in one spot">
      {places.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="Nothing saved yet"
          text="Tap the heart on any place to keep it here for later."
          onExplore={onExplore}
        />
      ) : (
        places.map((place) => (
          <div
            key={place.id}
            className="animate-rise flex items-center rounded-3xl bg-white pr-3 shadow-sm dark:bg-gray-900"
          >
            <button
              type="button"
              onClick={() => onSelect(place)}
              className="flex min-w-0 flex-1 items-center gap-3 rounded-3xl p-4 text-left"
            >
              <PlaceLogo place={place} size="md" />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-bold text-gray-900 dark:text-white">
                  {place.name}
                </span>
                <span className="block truncate text-sm text-gray-500 dark:text-gray-400">
                  {[place.category, describePlace(place, position)]
                    .filter(Boolean)
                    .join(" · ")}
                </span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => onRemove(place)}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-red-500 transition hover:bg-red-50 active:scale-90 dark:hover:bg-red-500/15"
              aria-label={`Unsave ${place.name}`}
            >
              <Heart size={19} fill="currentColor" />
            </button>
          </div>
        ))
      )}
    </Page>
  );
}

export default Saved;
