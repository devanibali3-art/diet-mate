import React, { useEffect, useRef, useState } from "react";
import { AlertCircle, Clock, Send } from "lucide-react";
import type { ChatMessage, UserProfile } from "../types";

interface ChatViewProps {
  profile: UserProfile;
  messages: ChatMessage[];
  isSending: boolean;
  errorMessage: string | null;
  onSendMessage: (text: string) => void;
  onRetryLast: () => void;
}

const STARTER_PROMPTS = [
  "Suggest a high-protein vegetarian dinner under 500 kcal",
  "I'm travelling this weekend, adjust my plan",
  "Give me a 10-minute Indian breakfast rich in protein",
  "How can I curb late-night sugar cravings?",
];

export const ChatView: React.FC<ChatViewProps> = ({
  profile,
  messages,
  isSending,
  errorMessage,
  onSendMessage,
  onRetryLast,
}) => {
  const [input, setInput] = useState("");
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isSending]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isSending) return;
    setInput("");
    onSendMessage(trimmed);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-13rem)] md:h-[calc(100vh-10rem)] rounded-2xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 border-b border-stone-100 dark:border-zinc-800 flex items-center justify-between gap-3">
        <div>
          <h1 className="text-base sm:text-lg font-bold text-stone-900 dark:text-zinc-100">
            Ask Diet Mate
          </h1>
          <p className="text-xs text-stone-500 dark:text-zinc-400">
            Tailored to {profile.dietType.replace("_", "-")} ·{" "}
            {profile.targets.calories} kcal target · Allergies:{" "}
            {profile.allergies.length ? profile.allergies.join(", ") : "None"}
          </p>
        </div>
      </div>

      {/* Starter Prompt Pills */}
      <div className="px-5 py-3 border-b border-stone-100 dark:border-zinc-800 flex items-center gap-2 overflow-x-auto no-scrollbar">
        {STARTER_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            disabled={isSending}
            onClick={() => onSendMessage(prompt)}
            className="min-h-[34px] px-3 py-1.5 rounded-xl bg-stone-100 dark:bg-zinc-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 text-xs font-medium text-stone-700 dark:text-zinc-300 hover:text-emerald-700 dark:hover:text-emerald-300 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Message Feed */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${
              msg.role === "user" ? "items-end" : "items-start"
            }`}
          >
            <div
              className={`max-w-[88%] sm:max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                msg.role === "user"
                  ? "bg-emerald-600 text-white"
                  : "bg-stone-100 dark:bg-zinc-800 text-stone-900 dark:text-zinc-100"
              }`}
            >
              <p className="whitespace-pre-wrap">{msg.content}</p>

              {msg.suggestedMeal && (
                <div className="mt-3 pt-3 border-t border-stone-200 dark:border-zinc-700 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                    <span className="tabular-nums">
                      {msg.suggestedMeal.calories} kcal
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {msg.suggestedMeal.protein}g P / {msg.suggestedMeal.carbs}g C /{" "}
                      {msg.suggestedMeal.fat}g F
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Clock className="w-3 h-3" />
                      {msg.suggestedMeal.prepTimeMinutes} min
                    </span>
                  </div>
                  <p className="font-semibold text-stone-900 dark:text-zinc-100">
                    {msg.suggestedMeal.name}
                  </p>
                  <p className="text-xs text-stone-600 dark:text-zinc-400">
                    {msg.suggestedMeal.description}
                  </p>
                  {msg.suggestedMeal.ingredients.length > 0 && (
                    <p className="text-xs text-stone-600 dark:text-zinc-400">
                      <strong className="text-stone-800 dark:text-zinc-200">
                        Ingredients:
                      </strong>{" "}
                      {msg.suggestedMeal.ingredients.join(", ")}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}

        {isSending && (
          <div className="flex items-start">
            <div className="rounded-2xl bg-stone-100 dark:bg-zinc-800 px-4 py-3 space-y-2 w-60 animate-pulse">
              <div className="h-3 w-40 rounded bg-stone-200 dark:bg-zinc-700" />
              <div className="h-3 w-28 rounded bg-stone-200 dark:bg-zinc-700" />
            </div>
          </div>
        )}

        {errorMessage && (
          <div className="rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 p-3 flex items-center justify-between gap-2 text-xs text-red-700 dark:text-red-300">
            <span className="inline-flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {errorMessage}
            </span>
            <button
              type="button"
              onClick={onRetryLast}
              className="font-semibold underline shrink-0 cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        <div ref={endRef} />
      </div>

      {/* Input Bar */}
      <form
        onSubmit={handleSubmit}
        className="p-3 sm:p-4 border-t border-stone-100 dark:border-zinc-800 flex items-center gap-2.5 bg-white dark:bg-zinc-900"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about swaps, eating out, travel plans, or quick recipes..."
          className="flex-1 min-h-[44px] px-4 py-2 rounded-xl border border-stone-200 dark:border-zinc-700 bg-stone-50 dark:bg-zinc-950 text-sm text-stone-900 dark:text-zinc-100 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
        />
        <button
          type="submit"
          disabled={!input.trim() || isSending}
          aria-label="Send message"
          className="min-h-[44px] min-w-[44px] px-4 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50 inline-flex items-center justify-center gap-2 text-sm font-medium cursor-pointer"
        >
          <Send className="w-4 h-4" />
          <span className="hidden sm:inline">Send</span>
        </button>
      </form>
    </div>
  );
};
