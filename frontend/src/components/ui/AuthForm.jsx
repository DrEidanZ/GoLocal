import { useState } from "react";

import { MapPin } from "lucide-react";

import { API_BASE_URL } from "../../lib/api";

// Shared by Login and Register: posts the form, stores the session and
// hands the user back.
function AuthForm({
  title,
  subtitle,
  endpoint,
  submitLabel,
  busyLabel,
  switchText,
  switchLabel,
  onSwitch,
  onSuccess,
  children,
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    const body = Object.fromEntries(new FormData(event.currentTarget));

    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Something went wrong.");
      }

      localStorage.setItem("golocal-token", data.token);
      localStorage.setItem("golocal-user", JSON.stringify(data.user));
      onSuccess(data.user);
    } catch (requestError) {
      setError(
        requestError instanceof TypeError
          ? "Can't reach GoLocal right now. Please try again."
          : requestError.message
      );
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-dvh flex-col bg-gradient-to-br from-blue-600 to-cyan-500 sm:items-center sm:justify-center sm:p-6 dark:from-blue-900 dark:to-cyan-900">
      <div className="px-6 pb-8 pt-14 text-white sm:pt-0 sm:text-center">
        <p className="inline-flex items-center gap-2 text-lg font-extrabold tracking-tight">
          <MapPin size={22} />
          GoLocal
        </p>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight">{title}</h1>
        <p className="mt-1 text-white/85">{subtitle}</p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="animate-rise w-full flex-1 space-y-4 rounded-t-[2rem] bg-white p-6 pt-8 sm:max-w-md sm:flex-none sm:rounded-3xl sm:shadow-2xl dark:bg-gray-900"
      >
        {error && (
          <p
            role="alert"
            className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-600 dark:bg-red-500/15 dark:text-red-300"
          >
            {error}
          </p>
        )}

        {children}

        <button
          type="submit"
          disabled={loading}
          className="!mt-6 h-13 w-full rounded-2xl bg-blue-600 font-bold text-white transition hover:bg-blue-700 active:scale-[0.98] disabled:cursor-wait disabled:opacity-60"
        >
          {loading ? busyLabel : submitLabel}
        </button>

        <p className="text-center text-sm text-gray-500 dark:text-gray-400">
          {switchText}{" "}
          <button
            type="button"
            onClick={onSwitch}
            className="py-2 font-bold text-blue-600 hover:underline dark:text-blue-400"
          >
            {switchLabel}
          </button>
        </p>
      </form>
    </main>
  );
}

export default AuthForm;
