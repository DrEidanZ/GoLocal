import { useState } from "react";

import {
  ChevronRight,
  Heart,
  LogOut,
  Moon,
  Pencil,
  Settings,
  ShoppingBag,
} from "lucide-react";

import { Page } from "../ui/Page";
import EditProfile from "./EditProfile";

function Row({ icon: Icon, tone, label, value, trailing, ...buttonProps }) {
  return (
    <button
      type="button"
      className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition hover:bg-gray-50 dark:hover:bg-gray-800/60"
      {...buttonProps}
    >
      <span
        className={`flex h-10 w-10 items-center justify-center rounded-xl ${tone}`}
      >
        <Icon size={18} />
      </span>
      <span className="flex-1 text-sm font-semibold text-gray-800 dark:text-gray-100">
        {label}
      </span>
      {value !== undefined && (
        <span className="text-sm font-bold tabular-nums text-gray-500 dark:text-gray-400">
          {value}
        </span>
      )}
      {trailing || <ChevronRight size={18} className="text-gray-400" />}
    </button>
  );
}

const cardClass =
  "divide-y divide-gray-100 overflow-hidden rounded-3xl bg-white shadow-sm dark:divide-gray-800 dark:bg-gray-900";

function Profile({
  user,
  savedCount,
  orderCount,
  darkMode,
  onToggleDarkMode,
  onSaved,
  onOrders,
  onAdmin,
  onLogout,
  onUserUpdate,
}) {
  const [isEditing, setIsEditing] = useState(false);

  return (
    <Page title="Profile">
      <div className="flex items-center gap-4 rounded-3xl bg-white p-4 shadow-sm dark:bg-gray-900">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-500 text-xl font-extrabold text-white">
          {(user.name || "G")[0].toUpperCase()}
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-lg font-extrabold text-gray-900 dark:text-white">
            {user.name}
          </h2>
          <p className="truncate text-sm text-gray-500 dark:text-gray-400">
            {user.email}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setIsEditing(true)}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-600 transition hover:bg-blue-100 active:scale-90 dark:bg-blue-500/15 dark:text-blue-400"
          aria-label="Edit profile"
        >
          <Pencil size={17} />
        </button>
      </div>

      <div className={cardClass}>
        <Row
          icon={ShoppingBag}
          tone="bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400"
          label="Orders"
          value={orderCount}
          onClick={onOrders}
        />
        <Row
          icon={Heart}
          tone="bg-red-50 text-red-500 dark:bg-red-500/15"
          label="Saved places"
          value={savedCount}
          onClick={onSaved}
        />
      </div>

      <div className={cardClass}>
        <Row
          icon={Moon}
          tone="bg-violet-50 text-violet-500 dark:bg-violet-500/15 dark:text-violet-400"
          label="Dark mode"
          role="switch"
          aria-checked={darkMode}
          onClick={onToggleDarkMode}
          trailing={
            <span
              className={`flex h-7 w-12 items-center rounded-full p-1 transition-colors ${
                darkMode ? "bg-blue-600" : "bg-gray-300"
              }`}
            >
              <span
                className={`h-5 w-5 rounded-full bg-white shadow transition-transform ${
                  darkMode ? "translate-x-5" : ""
                }`}
              />
            </span>
          }
        />
        {user.isAdmin === true && (
          <Row
            icon={Settings}
            tone="bg-green-50 text-green-600 dark:bg-green-500/15 dark:text-green-400"
            label="Admin Panel"
            onClick={onAdmin}
          />
        )}
      </div>

      <button
        type="button"
        onClick={onLogout}
        className="flex h-13 w-full items-center justify-center gap-2 rounded-3xl bg-white text-sm font-bold text-red-600 shadow-sm transition hover:bg-red-50 active:scale-[0.98] dark:bg-gray-900 dark:text-red-400 dark:hover:bg-red-500/10"
      >
        <LogOut size={17} />
        Log out
      </button>

      {isEditing && (
        <EditProfile
          user={user}
          onClose={() => setIsEditing(false)}
          onSaved={(updatedUser) => {
            onUserUpdate(updatedUser);
            setIsEditing(false);
          }}
        />
      )}
    </Page>
  );
}

export default Profile;
