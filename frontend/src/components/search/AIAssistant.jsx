import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import { Bot, ChevronRight, RotateCcw, Send, Sparkles, X } from "lucide-react";

import { API_BASE_URL, getAuthHeaders } from "../../lib/api";
import { describePlace, normalizePlace } from "../../lib/places";
import PlaceLogo from "../ui/PlaceLogo";

const STARTERS = [
  "Where can I eat chicken?",
  "Find me a hotel in the city",
  "How do I order food?",
];

const headerButtonClass =
  "flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 text-gray-600 transition hover:bg-gray-200 active:scale-90 disabled:opacity-40 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700";

function PlaceResult({ place, position, onSelect }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(place)}
      className="flex w-full items-center gap-3 rounded-2xl border border-gray-200 bg-white p-2.5 text-left transition hover:border-blue-300 active:scale-[0.98] dark:border-gray-700 dark:bg-gray-800"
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

function AIAssistant({ position, onSelectPlace }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const listEnd = useRef(null);

  const suggestions =
    messages.length === 0 ? STARTERS : messages.at(-1).suggestions || [];

  useEffect(() => {
    listEnd.current?.scrollIntoView({ block: "end" });
  }, [messages, loading, error, isOpen]);

  const close = () => setIsOpen(false);

  const handleSelect = (place) => {
    close();
    onSelectPlace(place);
  };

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

  const dialog = (
    <div
      className="animate-fade fixed inset-0 z-[120] flex items-end justify-center bg-black/50 p-3 backdrop-blur-sm sm:items-center"
      onClick={close}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-label="GoLocal AI"
        onClick={(event) => event.stopPropagation()}
        className="flex h-[min(85vh,600px)] w-full max-w-lg flex-col overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-2xl dark:border-gray-800 dark:bg-gray-900"
      >
        <header className="flex items-center gap-2 border-b border-gray-100 px-5 py-4 dark:border-gray-800">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-500 text-white">
            <Bot size={21} />
          </div>
          <div className="ml-1 flex-1">
            <h2 className="font-bold text-gray-900 dark:text-white">
              GoLocal AI
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Describe the place you&apos;re looking for
            </p>
          </div>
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
            onClick={close}
            className={headerButtonClass}
            aria-label="Close GoLocal AI"
          >
            <X size={18} />
          </button>
        </header>

        <div className="flex-1 space-y-4 overflow-y-auto p-4" aria-live="polite">
          {messages.length === 0 && (
            <p className="rounded-2xl bg-blue-50 p-4 text-sm leading-6 text-blue-900 dark:bg-blue-950/40 dark:text-blue-100">
              Ask about food, hotels, deliveries or rides in Cebu, in English,
              Tagalog or Cebuano. Try “Where can I eat chicken?”
            </p>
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
                <p className="w-fit whitespace-pre-wrap break-words rounded-2xl rounded-bl-md bg-gray-100 px-4 py-2.5 text-sm leading-6 text-gray-800 dark:bg-gray-800 dark:text-gray-100">
                  {message.text}
                </p>
                {message.places.map((place) => (
                  <PlaceResult
                    key={place.id}
                    place={place}
                    position={position}
                    onSelect={handleSelect}
                  />
                ))}
              </div>
            )
          )}

          {loading && (
            <p className="w-fit animate-pulse rounded-2xl rounded-bl-md bg-gray-100 px-4 py-2.5 text-sm text-gray-500 dark:bg-gray-800 dark:text-gray-400">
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
            <div className="quiet-scrollbar -mx-3 flex gap-2 overflow-x-auto px-3">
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
              <Send size={17} />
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

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="mx-4 mt-2 flex items-center gap-2 rounded-full border border-blue-200 bg-white/95 px-4 py-2.5 text-sm font-semibold text-blue-700 shadow-lg backdrop-blur transition hover:border-blue-300 hover:bg-blue-50 active:scale-[0.98] dark:border-blue-900 dark:bg-gray-900/95 dark:text-blue-300 dark:hover:bg-gray-800"
      >
        <Sparkles size={16} />
        Ask GoLocal AI
        <span className="ml-1 rounded-full bg-gradient-to-r from-blue-600 to-cyan-500 px-2 py-0.5 text-[10px] font-bold text-white">
          BETA
        </span>
      </button>

      {/* Rendered at the top level so the bottom menu can't cover it. */}
      {isOpen && createPortal(dialog, document.body)}
    </>
  );
}

export default AIAssistant;
