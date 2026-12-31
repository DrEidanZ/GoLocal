import { Bell, Moon, Package, Sparkles, Sun, User } from "lucide-react";

const iconButtonClass =
  "relative flex h-10 w-10 items-center justify-center rounded-full border border-gray-100 bg-white text-gray-700 shadow-md transition-all duration-150 hover:scale-105 hover:text-blue-600 active:scale-90 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200 dark:hover:text-blue-400";

function Header({
  onProfile,
  notifications,
  showNotifications,
  onToggleNotifications,
  darkMode,
  onToggleDarkMode,
}) {
  const hasUnread = notifications.some((notification) => !notification.read);

  return (
    <header className="relative z-30 flex items-center justify-between px-4 py-3">
      <div className="relative overflow-hidden rounded-2xl border border-white/80 bg-white/95 px-3 py-2 shadow-md backdrop-blur-md dark:border-gray-700/80 dark:bg-gray-900/95">
        <div className="pointer-events-none absolute -left-3 -top-3 h-12 w-12 rounded-full bg-blue-200/60 blur-xl dark:bg-blue-900/40" />
        <div className="relative z-10">
          <div className="flex items-center gap-1">
            <h1 className="text-xl font-extrabold tracking-tight text-gray-900 dark:text-white">
              Go
              <span className="bg-gradient-to-r from-blue-600 to-cyan-500 bg-clip-text text-transparent dark:from-blue-400 dark:to-cyan-300">
                Local
              </span>
            </h1>
            <Sparkles
              size={12}
              strokeWidth={2.2}
              className="ml-1 text-blue-500 dark:text-blue-400"
            />
          </div>
          <p className="text-xs font-medium text-gray-600 dark:text-gray-400">
            Explore your city
          </p>
        </div>
      </div>

      <div className="relative z-30 flex gap-2">
        <button
          type="button"
          onClick={onToggleDarkMode}
          className={iconButtonClass}
          aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
        >
          {darkMode ? (
            <Moon size={20} strokeWidth={2.2} className="text-blue-300" />
          ) : (
            <Sun size={20} strokeWidth={2.2} className="text-amber-500" />
          )}
        </button>

        <button
          type="button"
          onClick={() => onToggleNotifications(!showNotifications)}
          className={iconButtonClass}
          aria-label="Notifications"
          aria-expanded={showNotifications}
        >
          <Bell size={20} strokeWidth={2.2} />
          {hasUnread && (
            <span className="absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-red-500 dark:border-gray-900" />
          )}
        </button>

        <button
          type="button"
          onClick={onProfile}
          className={iconButtonClass}
          aria-label="Profile"
        >
          <User size={20} strokeWidth={2.2} />
        </button>

        {showNotifications && (
          <>
            <button
              type="button"
              tabIndex={-1}
              onClick={() => onToggleNotifications(false)}
              className="fixed inset-0 z-[998] cursor-default"
              aria-label="Close notifications"
            />
            <div className="animate-fade absolute right-0 top-12 z-[999] w-[min(18rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-2xl dark:border-gray-700 dark:bg-gray-900">
              <h2 className="border-b border-gray-100 px-4 py-3 text-sm font-bold text-gray-900 dark:border-gray-800 dark:text-white">
                Notifications
              </h2>

              {notifications.length > 0 ? (
                <div className="max-h-72 overflow-y-auto">
                  {notifications.map(({ id, title, message, read }) => (
                    <div
                      key={id}
                      className={`flex gap-3 border-b border-gray-100 px-4 py-4 last:border-b-0 dark:border-gray-800 ${
                        read ? "" : "bg-blue-50/50 dark:bg-blue-950/20"
                      }`}
                    >
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-500 dark:bg-blue-950/40">
                        <Package size={18} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                          {title}
                        </p>
                        <p className="mt-1 text-xs leading-5 text-gray-500 dark:text-gray-400">
                          {message}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="px-4 py-8 text-center">
                  <Bell
                    size={28}
                    className="mx-auto text-gray-300 dark:text-gray-600"
                  />
                  <p className="mt-3 text-sm font-semibold text-gray-700 dark:text-gray-200">
                    No notifications
                  </p>
                  <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                    Updates about your orders show up here.
                  </p>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </header>
  );
}

export default Header;
