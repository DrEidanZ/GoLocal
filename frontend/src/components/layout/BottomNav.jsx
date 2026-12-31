import { Compass, Heart, Package, User } from "lucide-react";

const TABS = [
  { icon: Compass, label: "Explore", value: "explore" },
  { icon: Package, label: "Orders", value: "orders" },
  { icon: Heart, label: "Saved", value: "saved" },
  { icon: User, label: "Profile", value: "profile" },
];

function BottomNav({ activeTab, setActiveTab }) {
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-gray-100 bg-white px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 md:inset-x-auto md:bottom-5 md:left-1/2 md:-translate-x-1/2 md:rounded-3xl md:border-0 md:pb-2 md:shadow-2xl dark:border-gray-800 dark:bg-gray-900"
    >
      <div className="mx-auto flex max-w-md justify-around">
        {TABS.map(({ icon: Icon, label, value }) => {
          const isActive = activeTab === value;

          return (
            <button
              key={value}
              type="button"
              onClick={() => setActiveTab(value)}
              aria-current={isActive ? "page" : undefined}
              className={`flex w-20 flex-col items-center gap-1 text-[11px] transition active:scale-95 ${
                isActive
                  ? "font-bold text-blue-600 dark:text-blue-400"
                  : "font-semibold text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              }`}
            >
              <span
                className={`flex h-8 w-14 items-center justify-center rounded-full transition-colors ${
                  isActive ? "bg-blue-100 dark:bg-blue-500/20" : ""
                }`}
              >
                <Icon size={20} strokeWidth={isActive ? 2.5 : 2} />
              </span>
              {label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}

export default BottomNav;
