// Shared frame for the Orders, Saved and Profile tabs.
export function Page({ title, subtitle, action, children }) {
  return (
    <div className="min-h-dvh bg-gray-50 pb-32 dark:bg-gray-950">
      <header className="bg-gradient-to-br from-blue-600 to-cyan-500 px-5 pb-14 pt-[max(1.75rem,env(safe-area-inset-top))] text-white dark:from-blue-800 dark:to-cyan-800">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight">{title}</h1>
            {subtitle && (
              <p className="mt-0.5 text-sm text-white/85">{subtitle}</p>
            )}
          </div>
          {action}
        </div>
      </header>

      <div className="mx-auto -mt-8 max-w-2xl space-y-3 px-4">{children}</div>
    </div>
  );
}

export function EmptyState({ icon: Icon, title, text, onExplore }) {
  return (
    <div className="animate-rise rounded-3xl bg-white px-6 py-14 text-center shadow-sm dark:bg-gray-900">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
        <Icon size={30} />
      </div>
      <h2 className="mt-4 text-lg font-bold text-gray-900 dark:text-white">
        {title}
      </h2>
      <p className="mx-auto mt-1 max-w-xs text-sm leading-6 text-gray-500 dark:text-gray-400">
        {text}
      </p>
      <button
        type="button"
        onClick={onExplore}
        className="mt-5 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-700 active:scale-95"
      >
        Explore places
      </button>
    </div>
  );
}
