import { useState } from "react";

import { Bell, CheckCircle, CircleAlert, MapPin, Moon, Sun } from "lucide-react";

const buttonClass =
  "relative flex h-10 w-10 items-center justify-center rounded-full bg-white/20 text-white transition hover:bg-white/30 active:scale-90";

function Header({
  user,
  onProfile,
  notifications,
  onNotificationsRead,
  darkMode,
  onToggleDarkMode,
}) {
  const [showNotifications, setShowNotifications] = useState(false);

  const hasUnread = notifications.some((item) => !item.read);
  const firstName = user.name?.trim().split(/\s+/)[0] || "there";

  const toggleNotifications = () => {
    if (!showNotifications) onNotificationsRead();
    setShowNotifications((current) => !current);
  };

  return (
    <header className="relative z-20 flex items-center justify-between gap-3">
      <div className="min-w-0 text-white">
        <p className="flex items-center gap-1 text-xs font-medium text-white/85">
          <MapPin size={13} />
          Cebu City
        </p>
        <h1 className="truncate text-xl font-extrabold tracking-tight">
          Hi, {firstName}
        </h1>
      </div>

      <div className="flex shrink-0 gap-2">
        <button
          type="button"
          onClick={onToggleDarkMode}
          className={buttonClass}
          aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
        >
          {darkMode ? <Sun size={19} /> : <Moon size={19} />}
        </button>

        <button
          type="button"
          onClick={toggleNotifications}
          className={buttonClass}
          aria-label={hasUnread ? "Notifications, new" : "Notifications"}
          aria-expanded={showNotifications}
        >
          <Bell size={19} />
          {hasUnread && (
            <span className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full border-2 border-blue-500 bg-amber-300" />
          )}
        </button>

        <button
          type="button"
          onClick={onProfile}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-sm font-extrabold text-blue-600 transition active:scale-90"
          aria-label="Profile"
        >
          {firstName[0].toUpperCase()}
        </button>
      </div>

      {showNotifications && (
        <div className="animate-fade absolute right-0 top-12 w-72 overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-gray-900">
          <h2 className="border-b border-gray-100 px-4 py-3 text-sm font-bold text-gray-900 dark:border-gray-800 dark:text-white">
            Notifications
          </h2>

          {notifications.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-gray-500 dark:text-gray-400">
              You're all caught up.
            </p>
          ) : (
            <ul className="max-h-72 divide-y divide-gray-100 overflow-y-auto dark:divide-gray-800">
              {notifications.map((item) => (
                <li key={item.id} className="flex items-start gap-3 px-4 py-3">
                  {item.type === "error" ? (
                    <CircleAlert size={18} className="mt-0.5 shrink-0 text-red-500" />
                  ) : (
                    <CheckCircle size={18} className="mt-0.5 shrink-0 text-green-500" />
                  )}
                  <p className="text-sm text-gray-700 dark:text-gray-200">
                    {item.message}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </header>
  );
}

export default Header;
