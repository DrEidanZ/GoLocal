import { CATEGORIES } from "../../lib/places";

function CategoryBar({ selectedCategory, setSelectedCategory }) {
  return (
    <div className="quiet-scrollbar w-full overflow-x-auto px-4 pb-2 sm:px-6">
      <div className="flex w-max gap-2.5">
        {CATEGORIES.map(({ name, icon: Icon, color }) => {
          const selected = selectedCategory === name;

          return (
            <button
              key={name}
              type="button"
              aria-pressed={selected}
              onClick={() => setSelectedCategory(name)}
              className={`flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-semibold transition-all duration-200 active:scale-95 ${
                selected
                  ? "border-blue-600 bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-lg shadow-blue-500/30"
                  : "border-white/80 bg-white/95 text-gray-700 shadow-md backdrop-blur-md hover:border-blue-200 hover:text-blue-600 dark:border-gray-700/80 dark:bg-gray-900/95 dark:text-gray-200 dark:hover:border-blue-700 dark:hover:text-blue-400"
              }`}
            >
              <Icon
                size={17}
                strokeWidth={selected ? 2.4 : 2.1}
                style={selected ? undefined : { color }}
              />
              <span>{name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default CategoryBar;
