import React from "react";
import {
  Droplets,
  Flame,
  Minus,
  Plus,
  RefreshCw,
  TrendingDown,
  TrendingUp,
  ArrowRight,
} from "lucide-react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type {
  AppTab,
  DailyCheckIn,
  Meal,
  MealFeedbackReason,
  UserProfile,
  WeeklyPlan,
} from "../types";
import {
  calculateAdherenceScore,
  calculateStreakDays,
  getTodayDayIndex,
} from "../utils/nutrition";
import { MacroRing } from "./MacroRings";
import { MealCard } from "./MealCard";

interface DashboardViewProps {
  profile: UserProfile;
  plan: WeeklyPlan;
  checkIns: DailyCheckIn[];
  todayCheckIn: DailyCheckIn;
  adaptingMealId: string | null;
  isReplanning: boolean;
  onUpdateWater: (delta: number) => void;
  onToggleMealStatus: (slot: Meal["slot"], status: "followed" | "skipped") => void;
  onAdaptMeal: (dayIndex: number, meal: Meal, reason: MealFeedbackReason) => void;
  onTriggerReplan: () => void;
  onNavigate: (tab: AppTab) => void;
}

const MOTIVATIONAL_TIPS = [
  "Consistent 80% adherence beats a rigid 100% week followed by burnout.",
  "Aim for 20–30g protein at breakfast to steady hunger hormones through 4 PM.",
  "Hydration supports energy and digestion—pair every meal with a full glass of water.",
  "Skipped a meal or ate out? Log it honestly so Diet Mate adapts tomorrow's load.",
];

export const DashboardView: React.FC<DashboardViewProps> = ({
  profile,
  plan,
  checkIns,
  todayCheckIn,
  adaptingMealId,
  isReplanning,
  onUpdateWater,
  onToggleMealStatus,
  onAdaptMeal,
  onTriggerReplan,
  onNavigate,
}) => {
  const todayIdx = getTodayDayIndex();
  const todayPlan = plan.days[todayIdx] || plan.days[0];
  const streak = calculateStreakDays(checkIns);
  const adherence = calculateAdherenceScore(checkIns);

  // Sum consumed macros from today's followed meals
  const consumed = (todayPlan?.meals || []).reduce(
    (acc, meal) => {
      const st = todayCheckIn.mealStatus[meal.slot];
      if (st === "followed") {
        acc.calories += meal.calories;
        acc.protein += meal.protein;
        acc.carbs += meal.carbs;
        acc.fat += meal.fat;
      }
      return acc;
    },
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );

  const plannedTotalCalories = (todayPlan?.meals || []).reduce(
    (sum, m) => sum + m.calories,
    0
  );

  const chartData = checkIns.slice(-10).map((c) => ({
    date: c.date.slice(5),
    weight: c.weightKg,
  }));

  const firstW = chartData[0]?.weight ?? profile.weightKg;
  const lastW = chartData[chartData.length - 1]?.weight ?? profile.weightKg;
  const weightDiff = Number((lastW - firstW).toFixed(1));
  const tip = MOTIVATIONAL_TIPS[todayIdx % MOTIVATIONAL_TIPS.length];

  return (
    <div className="space-y-6">
      {/* Greeting & Summary Header */}
      <section className="rounded-2xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div className="space-y-1.5 max-w-2xl">
            <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
              {todayPlan?.dayName || "Today"} · {plan.weekLabel}
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-stone-900 dark:text-zinc-100 text-balance">
              Good day, {profile.name}
            </h1>
            <p className="text-sm text-stone-600 dark:text-zinc-400 leading-relaxed">
              {tip}
            </p>
          </div>

          {/* 3 Clean KPI figures */}
          <div className="grid grid-cols-3 gap-4 sm:gap-6 pt-3 lg:pt-0 border-t lg:border-t-0 border-stone-100 dark:border-zinc-800 shrink-0">
            <div>
              <p className="text-xs text-stone-500 dark:text-zinc-400">Streak</p>
              <p className="mt-1 text-xl sm:text-2xl font-bold tabular-nums text-stone-900 dark:text-zinc-100 inline-flex items-center gap-1.5">
                <Flame className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                {streak}d
              </p>
            </div>
            <div>
              <p className="text-xs text-stone-500 dark:text-zinc-400">Adherence</p>
              <p className="mt-1 text-xl sm:text-2xl font-bold tabular-nums text-stone-900 dark:text-zinc-100">
                {adherence}%
              </p>
            </div>
            <div>
              <p className="text-xs text-stone-500 dark:text-zinc-400">Weight Trend</p>
              <p className="mt-1 text-xl sm:text-2xl font-bold tabular-nums text-stone-900 dark:text-zinc-100 inline-flex items-center gap-1">
                {weightDiff <= 0 ? (
                  <TrendingDown className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <TrendingUp className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                )}
                {weightDiff > 0 ? `+${weightDiff}` : weightDiff} kg
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Main 2-column grid: Calorie/Macro Rings + Water & Weight Trend */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Calorie & Macro Rings */}
        <section className="lg:col-span-7 rounded-2xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-6 flex flex-col justify-between">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-5">
            <div>
              <h2 className="text-base font-semibold text-stone-900 dark:text-zinc-100">
                Today&apos;s Nutrition Progress
              </h2>
              <p className="text-xs text-stone-500 dark:text-zinc-400 mt-0.5 tabular-nums">
                Planned menu: {plannedTotalCalories} kcal · Target: {plan.targets.calories} kcal
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("progress")}
              className="text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              Daily Check-In
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-5 py-2">
            <MacroRing
              label="Calories"
              current={consumed.calories}
              target={plan.targets.calories}
              unit=""
              colorClass="stroke-emerald-600 dark:stroke-emerald-400"
              size={92}
            />
            <MacroRing
              label="Protein"
              current={consumed.protein}
              target={plan.targets.protein}
              unit="g"
              colorClass="stroke-teal-600 dark:stroke-teal-400"
              size={92}
            />
            <MacroRing
              label="Carbs"
              current={consumed.carbs}
              target={plan.targets.carbs}
              unit="g"
              colorClass="stroke-amber-500 dark:stroke-amber-400"
              size={92}
            />
            <MacroRing
              label="Fat"
              current={consumed.fat}
              target={plan.targets.fat}
              unit="g"
              colorClass="stroke-stone-500 dark:stroke-zinc-400"
              size={92}
            />
          </div>
        </section>

        {/* Water Tracker & Mini Weight Trend */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          {/* Hydration Card */}
          <section className="rounded-2xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Droplets className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                <div>
                  <h2 className="text-base font-semibold text-stone-900 dark:text-zinc-100">
                    Water Tracker
                  </h2>
                  <p className="text-xs tabular-nums text-stone-500 dark:text-zinc-400">
                    {todayCheckIn.waterGlasses} of {profile.waterGoalGlasses} glasses (250 ml each)
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onUpdateWater(-1)}
                  disabled={todayCheckIn.waterGlasses <= 0}
                  aria-label="Remove one glass of water"
                  className="min-h-[40px] min-w-[40px] rounded-xl border border-stone-200 dark:border-zinc-700 flex items-center justify-center text-stone-700 dark:text-zinc-300 hover:bg-stone-50 dark:hover:bg-zinc-800 disabled:opacity-40 cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateWater(1)}
                  aria-label="Add one glass of water"
                  className="min-h-[40px] min-w-[40px] rounded-xl bg-emerald-600 text-white flex items-center justify-center hover:bg-emerald-700 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-8 gap-1.5">
              {Array.from({ length: profile.waterGoalGlasses }).map((_, idx) => {
                const filled = idx < todayCheckIn.waterGlasses;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() =>
                      onUpdateWater(idx + 1 - todayCheckIn.waterGlasses)
                    }
                    aria-label={`Set water to ${idx + 1} glasses`}
                    className={`h-7 rounded-lg transition-colors cursor-pointer ${
                      filled
                        ? "bg-emerald-500 dark:bg-emerald-500"
                        : "bg-stone-100 dark:bg-zinc-800 hover:bg-stone-200 dark:hover:bg-zinc-700"
                    }`}
                  />
                );
              })}
            </div>
          </section>

          {/* Mini Weight Trend */}
          <section className="rounded-2xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 flex-1">
            <div className="flex items-baseline justify-between mb-3">
              <div>
                <h2 className="text-base font-semibold text-stone-900 dark:text-zinc-100">
                  Weight Trajectory
                </h2>
                <p className="text-xs tabular-nums text-stone-500 dark:text-zinc-400">
                  Current {lastW} kg · Goal {profile.targetWeightKg} kg
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate("progress")}
                className="text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
              >
                Full Chart
              </button>
            </div>
            <div className="h-32 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 6, right: 8, left: -24, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.15} />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} stroke="#78716c" />
                  <YAxis
                    domain={["dataMin - 1", "dataMax + 1"]}
                    tick={{ fontSize: 11 }}
                    stroke="#78716c"
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: "12px",
                      fontSize: "12px",
                      border: "1px solid #e7e5e4",
                    }}
                  />
                  <ReferenceLine
                    y={profile.targetWeightKg}
                    stroke="#10b981"
                    strokeDasharray="4 4"
                  />
                  <Line
                    type="monotone"
                    dataKey="weight"
                    stroke="#059669"
                    strokeWidth={2.5}
                    dot={{ r: 3, fill: "#059669" }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </section>
        </div>
      </div>

      {/* Adaptation Insights Card */}
      <section className="rounded-2xl border border-emerald-200/80 dark:border-emerald-900/60 bg-emerald-50/50 dark:bg-emerald-950/20 p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-emerald-200/60 dark:border-emerald-900/40">
          <div>
            <h2 className="text-base font-semibold text-stone-900 dark:text-zinc-100">
              Adaptation Insights
            </h2>
            <p className="text-sm text-stone-600 dark:text-zinc-400 mt-0.5">
              {plan.adaptationSummary ||
                "Diet Mate monitors skipped meals, energy, and hunger to keep your weekly menu realistic."}
            </p>
          </div>
          <button
            type="button"
            onClick={onTriggerReplan}
            disabled={isReplanning}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700 disabled:opacity-60 inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${isReplanning ? "animate-spin" : ""}`} />
            {isReplanning ? "Adapting Plan..." : "Re-Plan Next Week"}
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
          {(plan.insights || []).slice(0, 3).map((insight) => (
            <div
              key={insight.id}
              className="rounded-xl bg-white dark:bg-zinc-900 border border-stone-200/80 dark:border-zinc-800 p-4"
            >
              <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400 capitalize">
                {insight.category}
              </p>
              <h3 className="mt-1 text-sm font-semibold text-stone-900 dark:text-zinc-100">
                {insight.title}
              </h3>
              <p className="mt-1 text-xs text-stone-600 dark:text-zinc-400 leading-relaxed">
                {insight.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Today's Meals */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-stone-900 dark:text-zinc-100">
              Today&apos;s Meals ({todayPlan?.dayName})
            </h2>
            <p className="text-xs text-stone-500 dark:text-zinc-400">
              Mark meals followed to update your macro rings, or tap an adaptation action to swap instantly.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("plan")}
            className="text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            Full 7-Day Plan
          </button>
        </div>

        <div className="space-y-4">
          {(todayPlan?.meals || []).map((meal) => (
            <MealCard
              key={meal.id}
              meal={meal}
              status={todayCheckIn.mealStatus[meal.slot] || "pending"}
              isAdapting={adaptingMealId === meal.id}
              onToggleStatus={(st) => onToggleMealStatus(meal.slot, st)}
              onAdaptMeal={(m, reason) => onAdaptMeal(todayIdx, m, reason)}
            />
          ))}
        </div>
      </section>
    </div>
  );
};
