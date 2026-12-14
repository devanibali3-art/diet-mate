import React, { useState } from "react";
import {
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  RefreshCw,
  SkipForward,
  ThumbsDown,
  Timer,
  Utensils,
} from "lucide-react";
import type { Meal, MealFeedbackReason } from "../types";

interface MealCardProps {
  meal: Meal;
  status?: "followed" | "skipped" | "pending";
  isAdapting?: boolean;
  onToggleStatus?: (status: "followed" | "skipped") => void;
  onAdaptMeal: (meal: Meal, reason: MealFeedbackReason) => void;
}

const SLOT_LABELS: Record<Meal["slot"], string> = {
  breakfast: "Breakfast",
  lunch: "Lunch",
  snack: "Snack",
  dinner: "Dinner",
};

export const MealCard: React.FC<MealCardProps> = ({
  meal,
  status = "pending",
  isAdapting = false,
  onToggleStatus,
  onAdaptMeal,
}) => {
  const [expanded, setExpanded] = useState(false);

  if (isAdapting) {
    return (
      <div className="rounded-2xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 animate-pulse">
        <div className="flex items-center justify-between gap-4">
          <div className="space-y-2 flex-1">
            <div className="h-3.5 w-24 rounded bg-stone-200 dark:bg-zinc-800" />
            <div className="h-5 w-3/4 rounded bg-stone-200 dark:bg-zinc-800" />
            <div className="h-3.5 w-1/2 rounded bg-stone-100 dark:bg-zinc-800/70" />
          </div>
          <div className="h-9 w-24 rounded-xl bg-stone-200 dark:bg-zinc-800" />
        </div>
        <div className="mt-4 h-3 w-48 rounded bg-emerald-100 dark:bg-emerald-950/60" />
      </div>
    );
  }

  return (
    <article className="rounded-2xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 transition-colors">
      {/* Top quiet metadata line (zero-pill discipline) */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 dark:text-zinc-400">
          <span className="font-semibold text-emerald-700 dark:text-emerald-400">
            {SLOT_LABELS[meal.slot]}
          </span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums font-medium text-stone-700 dark:text-zinc-300">
            {meal.calories} kcal
          </span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            {meal.protein}g P / {meal.carbs}g C / {meal.fat}g F
          </span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1 tabular-nums">
            <Clock className="w-3.5 h-3.5" />
            {meal.prepTimeMinutes} min
          </span>
        </div>

        {onToggleStatus && (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onToggleStatus("followed")}
              className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                status === "followed"
                  ? "bg-emerald-600 text-white"
                  : "border border-stone-200 dark:border-zinc-700 text-stone-700 dark:text-zinc-300 hover:bg-stone-50 dark:hover:bg-zinc-800"
              }`}
            >
              <Check className="w-3.5 h-3.5" />
              {status === "followed" ? "Followed" : "Mark Followed"}
            </button>
            <button
              type="button"
              onClick={() => onToggleStatus("skipped")}
              className={`min-h-[36px] px-2.5 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                status === "skipped"
                  ? "bg-amber-600 text-white"
                  : "border border-stone-200 dark:border-zinc-700 text-stone-600 dark:text-zinc-400 hover:bg-stone-50 dark:hover:bg-zinc-800"
              }`}
              title="Mark meal skipped"
            >
              <SkipForward className="w-3.5 h-3.5" />
              Skip
            </button>
          </div>
        )}
      </div>

      {/* Meal title & description */}
      <div className="mt-2.5 flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <h3 className="text-base sm:text-lg font-semibold text-stone-900 dark:text-zinc-100 leading-snug">
            {meal.name}
          </h3>
          <p className="mt-1 text-sm text-stone-600 dark:text-zinc-400 leading-relaxed">
            {meal.description}
          </p>
          {meal.adaptedNote && (
            <p className="mt-2 text-xs font-medium text-emerald-700 dark:text-emerald-400">
              Adapted: {meal.adaptedNote}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="min-h-[40px] min-w-[40px] px-3 py-2 rounded-xl border border-stone-200 dark:border-zinc-800 text-xs font-medium text-stone-700 dark:text-zinc-300 hover:bg-stone-50 dark:hover:bg-zinc-800 inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
          aria-expanded={expanded}
        >
          <span className="hidden sm:inline">
            {expanded ? "Hide Recipe" : "Recipe"}
          </span>
          {expanded ? (
            <ChevronUp className="w-4 h-4" />
          ) : (
            <ChevronDown className="w-4 h-4" />
          )}
        </button>
      </div>

      {/* Expanded Ingredients & Steps */}
      {expanded && (
        <div className="mt-4 pt-4 border-t border-stone-100 dark:border-zinc-800 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="text-xs font-semibold text-stone-500 dark:text-zinc-400 tracking-wide mb-2.5">
              Ingredients
            </h4>
            <ul className="space-y-1.5">
              {meal.ingredients.map((ing, idx) => (
                <li
                  key={`${meal.id}-ing-${idx}`}
                  className="flex items-baseline justify-between gap-3 text-sm text-stone-700 dark:text-zinc-300 py-1 border-b border-stone-100/70 dark:border-zinc-800/60 last:border-0"
                >
                  <span>{ing.item}</span>
                  <span className="text-xs tabular-nums text-stone-500 dark:text-zinc-400 shrink-0">
                    {ing.quantity}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-stone-500 dark:text-zinc-400 tracking-wide mb-2.5">
              Quick Recipe Steps
            </h4>
            <ol className="space-y-2">
              {meal.recipeSteps.map((step, idx) => (
                <li
                  key={`${meal.id}-step-${idx}`}
                  className="flex items-start gap-2.5 text-sm text-stone-700 dark:text-zinc-300 leading-relaxed"
                >
                  <span className="tabular-nums text-xs font-semibold text-emerald-700 dark:text-emerald-400 mt-0.5 shrink-0">
                    0{idx + 1}.
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}

      {/* Per-Meal Adaptive Action Bar */}
      <div className="mt-4 pt-3 border-t border-stone-100 dark:border-zinc-800 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => onAdaptMeal(meal, "swap")}
          className="min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium text-stone-700 dark:text-zinc-300 bg-stone-100 dark:bg-zinc-800 hover:bg-emerald-50 hover:text-emerald-700 dark:hover:bg-emerald-950/60 dark:hover:text-emerald-300 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Swap this meal
        </button>
        <button
          type="button"
          onClick={() => onAdaptMeal(meal, "too_heavy")}
          className="min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium text-stone-600 dark:text-zinc-400 hover:bg-stone-100 dark:hover:bg-zinc-800 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Utensils className="w-3.5 h-3.5" />
          Too heavy
        </button>
        <button
          type="button"
          onClick={() => onAdaptMeal(meal, "didnt_like")}
          className="min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium text-stone-600 dark:text-zinc-400 hover:bg-stone-100 dark:hover:bg-zinc-800 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ThumbsDown className="w-3.5 h-3.5" />
          Didn&apos;t like it
        </button>
        <button
          type="button"
          onClick={() => onAdaptMeal(meal, "not_enough_time")}
          className="min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium text-stone-600 dark:text-zinc-400 hover:bg-stone-100 dark:hover:bg-zinc-800 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Timer className="w-3.5 h-3.5" />
          Not enough time
        </button>
      </div>
    </article>
  );
};
