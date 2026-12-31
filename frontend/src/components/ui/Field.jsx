import { useId } from "react";

function Field({ label, icon: Icon, ...inputProps }) {
  const id = useId();

  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1.5 block text-sm font-semibold text-gray-700 dark:text-gray-200"
      >
        {label}
      </label>

      <div className="relative">
        {Icon && (
          <Icon
            size={18}
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
          />
        )}

        <input
          id={id}
          className={`h-12 w-full rounded-xl border border-gray-200 bg-gray-50 pr-4 text-base text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/15 sm:text-sm dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:focus:bg-gray-800 ${
            Icon ? "pl-11" : "pl-4"
          }`}
          {...inputProps}
        />
      </div>
    </div>
  );
}

export default Field;
