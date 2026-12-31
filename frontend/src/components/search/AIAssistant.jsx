import { useState } from "react";
import {
  Bot,
  X,
  Send,
  MapPin,
  Sparkles,
  LoaderCircle,
} from "lucide-react";

import { API_BASE_URL, getAuthHeaders } from "../../lib/api";

function AIAssistant({ onSelectPlace, position }) {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [response, setResponse] = useState(null);

  const handleSubmit = async (event) => {
    event.preventDefault();

    const request = message.trim();
    if (!request || loading) return;

    setLoading(true);
    setError("");
    setResponse(null);

    try {
      const result = await fetch(
        `${API_BASE_URL}/api/assistant/search`,
        {
          method: "POST",
          headers: getAuthHeaders({ "Content-Type": "application/json" }),
          body: JSON.stringify({
            message: request,
            location: Array.isArray(position) ? position : null,
          }),
        }
      );

      const data = await result.json();

      if (!result.ok) {
        throw new Error(data.message || "GoLocal AI could not complete your search.");
      }

      setResponse(data);
    } catch (err) {
      setError(
        err.message || "Could not connect to GoLocal AI. Check your backend."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSelect = (place) => {
    onSelectPlace(place);
    setIsOpen(false);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="mx-4 mt-2 flex items-center gap-2 rounded-full border border-blue-200 bg-white/95 px-4 py-2.5 text-sm font-semibold text-blue-700 shadow-lg backdrop-blur transition hover:bg-blue-50 active:scale-[0.98] dark:border-blue-900 dark:bg-gray-900/95 dark:text-blue-300 dark:hover:bg-gray-800"
      >
        <Sparkles size={16} />
        Ask GoLocal AI
        <span className="ml-1 rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-blue-950 dark:text-blue-300">
          BETA
        </span>
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-[120] flex items-end justify-center bg-black/50 p-3 backdrop-blur-sm sm:items-center">
          <section className="max-h-[85vh] w-full max-w-lg overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-2xl dark:border-gray-800 dark:bg-gray-900">
            <header className="flex items-center justify-between border-b border-gray-100 px-5 py-4 dark:border-gray-800">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-100 text-blue-600 dark:bg-blue-950 dark:text-blue-300">
                  <Bot size={21} />
                </div>
                <div>
                  <h2 className="font-bold text-gray-900 dark:text-white">
                    GoLocal AI
                  </h2>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Describe the place you're looking for
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 text-gray-600 transition hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
                aria-label="Close GoLocal AI"
              >
                <X size={18} />
              </button>
            </header>

            <div className="max-h-[calc(85vh-150px)] space-y-4 overflow-y-auto p-5">
              <div className="rounded-2xl bg-blue-50 p-4 text-sm leading-6 text-blue-900 dark:bg-blue-950/40 dark:text-blue-100">
                Try something like “Find affordable Filipino restaurants under ₱200” or “Show me budget-friendly places for family dinner.”
              </div>

              <form onSubmit={handleSubmit} className="space-y-2">
                <label
                  htmlFor="golocal-ai-prompt"
                  className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400"
                >
                  What are you looking for?
                </label>
                <textarea
                  id="golocal-ai-prompt"
                  required
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  maxLength={500}
                  rows={3}
                  placeholder="Describe your ideal restaurant..."
                  className="w-full resize-none rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                />
                <button
                  type="submit"
                  disabled={!message.trim() || loading}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-blue-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <LoaderCircle size={17} className="animate-spin" />
                      Finding matches...
                    </>
                  ) : (
                    <>
                      <Send size={16} />
                      Find restaurants
                    </>
                  )}
                </button>
              </form>

              {error && (
                <p role="alert" className="rounded-xl bg-red-50 px-3 py-2.5 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">
                  {error}
                </p>
              )}

              {response && (
                <div className="space-y-3">
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-200">
                    {response.message}
                  </p>

                  {response.results?.map((place) => (
                    <button
                      type="button"
                      key={place.id}
                      onClick={() => handleSelect(place)}
                      className="flex w-full items-center gap-3 rounded-2xl border border-gray-200 p-3 text-left transition hover:border-blue-300 hover:bg-blue-50/60 dark:border-gray-700 dark:hover:border-blue-800 dark:hover:bg-blue-950/20"
                    >
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gray-100 dark:bg-gray-800">
                        {place.logo ? (
                          <img
                            src={place.logo}
                            alt=""
                            className="h-full w-full object-contain p-1"
                          />
                        ) : (
                          <MapPin size={20} className="text-blue-500" />
                        )}
                      </div>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-bold text-gray-900 dark:text-white">
                          {place.name}
                        </span>
                        <span className="mt-0.5 block text-xs text-gray-500 dark:text-gray-400">
                          {place.category}
                          {place.distance_km !== null && place.distance_km !== undefined && Number.isFinite(Number(place.distance_km))
                            ? ` · ${Number(place.distance_km).toFixed(1)} km away`
                            : ""}
                          {place.price !== null && place.price !== undefined
                            ? ` · Starting at ₱${Number(place.price).toLocaleString()}`
                            : " · Price not listed"}
                        </span>
                        {place.description && (
                          <span className="mt-1 line-clamp-2 block text-xs text-gray-500 dark:text-gray-400">
                            {place.description}
                          </span>
                        )}
                      </span>
                      <MapPin size={16} className="shrink-0 text-blue-500" />
                    </button>
                  ))}

                  <p className="text-[11px] leading-5 text-gray-400 dark:text-gray-500">
                    Results are based on GoLocal's saved restaurant information. Starting prices are estimates, not verified menu-item prices.
                  </p>
                </div>
              )}
            </div>
          </section>
        </div>
      )}
    </>
  );
}

export default AIAssistant;
