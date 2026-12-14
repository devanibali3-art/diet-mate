import React, { useState } from "react";
import { AlertCircle, RefreshCw, Sparkles } from "lucide-react";
import type {
  DailyCheckIn,
  Meal,
  MealFeedbackReason,
  UserProfile,
  WeeklyPlan,
} from "../types";
import { getTodayDayIndex } from "../utils/nutrition";
import { MealCard } from "./MealCard";

interface MealPlanViewProps {
  profile: UserProfile;
  plan: WeeklyPlan;
  todayCheckIn: DailyCheckIn;
  isGeneratingPlan: boolean;
  isReplanning: boolean;
  adaptingMealId: string | null;
  errorMessage: string | null;
  onRetryLastAction: () => void;
  onGenerateFreshPlan: (focusNote?: string) => void;
  onTriggerReplan: (focusRequest?: string) => void;
  onAdaptMeal: (dayIndex: number, meal: Meal, reason: MealFeedbackReason) => void;
  onToggleTodayMealStatus: (slot: Meal["slot"], status: "followed" | "skipped") => void;
}

export const MealPlanView: React.FC<MealPlanViewProps> = ({
  profile,
  plan,
  todayCheckIn,
  isGeneratingPlan,
  isReplanning,
  adaptingMealId,
  errorMessage,
  onRetryLastAction,
  onGenerateFreshPlan,
  onTriggerReplan,
  onAdaptMeal,
  onToggleTodayMealStatus,
}) => {
  const todayIdx = getTodayDayIndex();
  const [selectedDayIndex, setSelectedDayIndex] = useState<number>(todayIdx);
  const [focusNote, setFocusNote] = useState("");

  const activeDay =
    plan.days.find((d) => d.dayIndex === selectedDayIndex) || plan.days[0];

  const dayTotals = (activeDay?.meals || []).reduce(
    (acc, m) => {
      acc.calories += m.calories;
      acc.protein += m.protein;
      acc.carbs += m.carbs;
      acc.fat += m.fat;
      return acc;
    },
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );

  const isBusy = isGeneratingPlan || isReplanning;

  return (
    <div className="space-y-6">
      {/* Plan Control Header */}
      <section className="rounded-2xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
              {plan.weekLabel}
            </p>
            <h1 className="text-xl sm:text-2xl font-bold text-stone-900 dark:text-zinc-100 mt-0.5">
              7-Day Adaptive Meal Plan
            </h1>
            <p className="text-sm text-stone-600 dark:text-zinc-400 mt-1">
              Target: {plan.targets.calories} kcal · {plan.targets.protein}g protein ·{" "}
              {plan.targets.carbs}g carbs · {plan.targets.fat}g fat
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onTriggerReplan(focusNote.trim() || undefined)}
              disabled={isBusy}
              className="min-h-[42px] px-4 py-2 rounded-xl border border-emerald-600 text-emerald-700 dark:text-emerald-400 dark:border-emerald-500 text-sm font-medium hover:bg-emerald-50 dark:hover:bg-emerald-950/40 disabled:opacity-50 inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${isReplanning ? "animate-spin" : ""}`} />
              {isReplanning ? "Adapting..." : "Adaptive Weekly Re-Plan"}
            </button>
            <button
              type="button"
              onClick={() => onGenerateFreshPlan(focusNote.trim() || undefined)}
              disabled={isBusy}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700 disabled:opacity-50 inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Sparkles className={`w-4 h-4 ${isGeneratingPlan ? "animate-pulse" : ""}`} />
              {isGeneratingPlan ? "Generating Week..." : "Generate New AI Plan"}
            </button>
          </div>
        </div>

        {/* Optional Steering Input */}
        <div className="mt-4 pt-4 border-t border-stone-100 dark:border-zinc-800 flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={focusNote}
            onChange={(e) => setFocusNote(e.target.value)}
            placeholder="Optional preference for next generation (e.g., high-protein tiffin lunches, no paneer this week)..."
            className="flex-1 min-h-[42px] px-3.5 py-2 rounded-xl border border-stone-200 dark:border-zinc-700 bg-stone-50 dark:bg-zinc-950 text-sm text-stone-900 dark:text-zinc-100 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <p className="text-xs text-stone-500 dark:text-zinc-400 self-center shrink-0">
            Allergies enforced: {profile.allergies.length ? profile.allergies.join(", ") : "None"}
          </p>
        </div>
      </section>

      {/* Error Banner with Retry */}
      {errorMessage && (
        <div
          role="alert"
          className="rounded-2xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-start gap-2.5 text-sm text-red-800 dark:text-red-300">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
          <button
            type="button"
            onClick={onRetryLastAction}
            className="min-h-[38px] px-4 py-1.5 rounded-xl bg-red-600 text-white text-xs font-medium hover:bg-red-700 shrink-0 cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* Day Selector Bar */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {plan.days.map((day) => {
          const isSelected = day.dayIndex === activeDay?.dayIndex;
          const isToday = day.dayIndex === todayIdx;
          return (
            <button
              key={day.dayIndex}
              type="button"
              onClick={() => setSelectedDayIndex(day.dayIndex)}
              className={`min-h-[42px] px-4 py-2 rounded-xl text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isSelected
                  ? "bg-emerald-600 text-white"
                  : "bg-white dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 text-stone-700 dark:text-zinc-300 hover:bg-stone-50 dark:hover:bg-zinc-800"
              }`}
            >
              {day.dayName}
              {isToday ? " (Today)" : ""}
            </button>
          );
        })}
      </div>

      {/* Loading Skeleton for Whole Week Generation */}
      {isBusy ? (
        <div className="space-y-4">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="rounded-2xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 animate-pulse space-y-3"
            >
              <div className="h-3.5 w-40 rounded bg-stone-200 dark:bg-zinc-800" />
              <div className="h-5 w-2/3 rounded bg-stone-200 dark:bg-zinc-800" />
              <div className="h-4 w-5/6 rounded bg-stone-100 dark:bg-zinc-800/70" />
              <div className="pt-2 flex gap-2">
                <div className="h-8 w-28 rounded-lg bg-stone-100 dark:bg-zinc-800" />
                <div className="h-8 w-24 rounded-lg bg-stone-100 dark:bg-zinc-800" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <>
          {/* Selected Day Summary Bar */}
          {activeDay && (
            <div className="flex flex-wrap items-center justify-between gap-2 px-1">
              <h2 className="text-base font-semibold text-stone-900 dark:text-zinc-100">
                {activeDay.dayName} Menu
              </h2>
              <p className="text-xs sm:text-sm tabular-nums text-stone-600 dark:text-zinc-400">
                Day total: <strong className="text-stone-900 dark:text-zinc-100">{dayTotals.calories} kcal</strong> ·{" "}
                {dayTotals.protein}g P · {dayTotals.carbs}g C · {dayTotals.fat}g F
              </p>
            </div>
          )}

          {/* Meals for Selected Day */}
          <div className="space-y-4">
            {(activeDay?.meals || []).map((meal) => (
              <MealCard
                key={meal.id}
                meal={meal}
                status={
                  activeDay.dayIndex === todayIdx
                    ? todayCheckIn.mealStatus[meal.slot] || "pending"
                    : undefined
                }
                isAdapting={adaptingMealId === meal.id}
                onToggleStatus={
                  activeDay.dayIndex === todayIdx
                    ? (st) => onToggleTodayMealStatus(meal.slot, st)
                    : undefined
                }
                onAdaptMeal={(m, reason) =>
                  onAdaptMeal(activeDay.dayIndex, m, reason)
                }
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
};
