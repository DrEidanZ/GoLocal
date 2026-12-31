import { CATEGORIES } from "../../lib/places";

function CategoryBar({ selectedCategory, setSelectedCategory }) {
  return (
    <div className="grid grid-cols-4 gap-2">
      {CATEGORIES.map(({ name, icon: Icon, tile }) => {
        const selected = selectedCategory === name;

        return (
          <button
            key={name}
            type="button"
            onClick={() => setSelectedCategory(name)}
            aria-pressed={selected}
            className={`flex flex-col items-center gap-1.5 rounded-2xl py-2 text-xs transition active:scale-95 ${
              selected
                ? "bg-gray-100 font-bold text-gray-900 dark:bg-gray-800 dark:text-white"
                : "font-semibold text-gray-500 hover:bg-gray-50 dark:text-gray-400 dark:hover:bg-gray-800/60"
            }`}
          >
            <span
              className={`flex h-11 w-11 items-center justify-center rounded-2xl ${tile}`}
            >
              <Icon size={22} strokeWidth={2.2} />
            </span>
            {name}
          </button>
        );
      })}
    </div>
  );
}

export default CategoryBar;
