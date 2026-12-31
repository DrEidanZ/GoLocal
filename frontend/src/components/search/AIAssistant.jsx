import { useEffect, useRef, useState } from "react";

import { ArrowUp, ChevronRight, RotateCcw, Sparkles, X } from "lucide-react";

import { API_BASE_URL, getAuthHeaders } from "../../lib/api";
import { describePlace, normalizePlace } from "../../lib/places";
import PlaceLogo from "../ui/PlaceLogo";

const STARTERS = [
  "Where can I eat chicken?",
  "Find me a hotel in the city",
  "How do I order food?",
];

const headerButtonClass =
  "flex h-9 w-9 items-center justify-center rounded-full bg-white/20 text-white transition hover:bg-white/30 active:scale-90 disabled:opacity-40";

function PlaceResult({ place, position, onSelect }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(place)}
      className="flex w-full items-center gap-3 rounded-2xl border border-gray-100 bg-white p-2.5 text-left transition hover:border-blue-300 active:scale-[0.98] dark:border-gray-700 dark:bg-gray-800"
    >
      <PlaceLogo place={place} />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-bold text-gray-900 dark:text-white">
          {place.name}
        </span>
        <span className="block truncate text-xs text-gray-500 dark:text-gray-400">
          {[place.category, describePlace(place, position)]
            .filter(Boolean)
            .join(" · ")}
        </span>
      </span>
      <ChevronRight size={17} className="shrink-0 text-gray-400" />
    </button>
  );
}

// `messages` lives in the parent so the chat survives closing this panel.
function AIAssistant({
  messages,
  setMessages,
  position,
  onSelectPlace,
  onClose,
}) {
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const listEnd = useRef(null);

  const suggestions =
    messages.length === 0 ? STARTERS : messages.at(-1).suggestions || [];

  useEffect(() => {
    listEnd.current?.scrollIntoView({ block: "end" });
  }, [messages, loading, error]);

  const send = async (text) => {
    const message = text.trim();
    if (!message || loading) return;

    const history = [...messages, { role: "user", text: message }];
    setMessages(history);
    setDraft("");
    setError("");
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/assistant/chat`, {
        method: "POST",
        headers: getAuthHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({
          messages: history.map(({ role, text: body }) => ({
            role,
            text: body,
          })),
          location: position,
        }),
      });
      const data = await response.json();

      if (!response.ok) throw new Error(data.message);

      setMessages([
        ...history,
        {
          role: "assistant",
          text: data.reply,
          places: data.places.map(normalizePlace),
          suggestions: data.suggestions,
        },
      ]);
    } catch (requestError) {
      // Put the message back so it can be sent again.
      setMessages(messages);
      setDraft(message);
      setError(
        requestError instanceof TypeError || !requestError.message
          ? "Can't reach GoLocal AI right now. Please try again."
          : requestError.message
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="animate-fade fixed inset-0 z-[120] flex items-end justify-center bg-gray-950/50 sm:items-center sm:p-4"
      onClick={onClose}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-label="GoLocal AI"
        onClick={(event) => event.stopPropagation()}
        className="animate-rise flex h-[88dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-gray-50 sm:h-[min(700px,90dvh)] sm:rounded-3xl dark:bg-gray-950"
      >
        <header className="flex items-center gap-2 bg-gradient-to-br from-blue-600 to-cyan-500 p-4 text-white dark:from-blue-800 dark:to-cyan-800">
          <Sparkles size={20} />
          <h2 className="flex-1 text-lg font-extrabold tracking-tight">
            GoLocal AI
          </h2>
          {messages.length > 0 && (
            <button
              type="button"
              onClick={() => setMessages([])}
              disabled={loading}
              className={headerButtonClass}
              aria-label="Start a new chat"
            >
              <RotateCcw size={16} />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className={headerButtonClass}
            aria-label="Close GoLocal AI"
          >
            <X size={18} />
          </button>
        </header>

        <div className="flex-1 space-y-4 overflow-y-auto p-4" aria-live="polite">
          {messages.length === 0 && (
            <div className="px-2 pt-6">
              <p className="text-2xl font-extrabold tracking-tight text-gray-900 dark:text-white">
                What are you looking for?
              </p>
              <p className="mt-1 text-sm leading-6 text-gray-500 dark:text-gray-400">
                Ask about food, hotels, deliveries or rides in Cebu, in English,
                Tagalog or Cebuano.
              </p>
            </div>
          )}

          {messages.map((message, index) =>
            message.role === "user" ? (
              <p
                key={index}
                className="ml-auto w-fit max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-br-md bg-blue-600 px-4 py-2.5 text-sm leading-6 text-white"
              >
                {message.text}
              </p>
            ) : (
              <div key={index} className="max-w-[92%] space-y-2">
                <p className="w-fit whitespace-pre-wrap break-words rounded-2xl rounded-bl-md bg-white px-4 py-2.5 text-sm leading-6 text-gray-800 shadow-sm dark:bg-gray-800 dark:text-gray-100">
                  {message.text}
                </p>
                {message.places.map((place) => (
                  <PlaceResult
                    key={place.id}
                    place={place}
                    position={position}
                    onSelect={onSelectPlace}
                  />
                ))}
              </div>
            )
          )}

          {loading && (
            <p className="w-fit animate-pulse rounded-2xl rounded-bl-md bg-white px-4 py-2.5 text-sm text-gray-500 shadow-sm dark:bg-gray-800 dark:text-gray-400">
              Thinking…
            </p>
          )}

          {error && (
            <p
              role="alert"
              className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-medium text-red-600 dark:bg-red-500/15 dark:text-red-300"
            >
              {error}
            </p>
          )}

          <div ref={listEnd} />
        </div>

        <footer className="space-y-3 border-t border-gray-100 bg-white p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] dark:border-gray-800 dark:bg-gray-900">
          {!loading && suggestions.length > 0 && (
            <div className="no-scrollbar -mx-3 flex gap-2 overflow-x-auto px-3">
              {suggestions.map((text) => (
                <button
                  type="button"
                  key={text}
                  onClick={() => send(text)}
                  className="shrink-0 rounded-full bg-blue-50 px-3.5 py-2 text-sm font-semibold text-blue-700 transition hover:bg-blue-100 active:scale-95 dark:bg-blue-500/15 dark:text-blue-300"
                >
                  {text}
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={(event) => {
              event.preventDefault();
              send(draft);
            }}
            className="flex items-center gap-2 rounded-2xl bg-gray-100 p-1.5 pl-4 focus-within:ring-2 focus-within:ring-blue-500 dark:bg-gray-800"
          >
            <input
              type="text"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              maxLength={500}
              placeholder="Ask GoLocal AI"
              aria-label="Message GoLocal AI"
              autoFocus
              className="h-10 min-w-0 flex-1 bg-transparent text-base text-gray-900 outline-none placeholder:text-gray-500 sm:text-sm dark:text-white"
            />
            <button
              type="submit"
              disabled={!draft.trim() || loading}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white transition hover:bg-blue-700 active:scale-90 disabled:opacity-40"
              aria-label="Send"
            >
              <ArrowUp size={19} />
            </button>
          </form>

          <p className="text-center text-xs text-gray-500 dark:text-gray-400">
            AI can make mistakes. Don't share personal details; chats are
            processed by Google.
          </p>
        </footer>
      </section>
    </div>
  );
}

export default AIAssistant;
