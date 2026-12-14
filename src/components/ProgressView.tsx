import React, { useState } from "react";
import { AlertCircle, CheckCircle2, RefreshCw } from "lucide-react";
import {
  Bar,
  BarChart,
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
  DailyCheckIn,
  FeedbackEvent,
  MealSlot,
  UserProfile,
  WeeklyPlan,
} from "../types";
import { calculateAdherenceScore, calculateStreakDays } from "../utils/nutrition";

interface ProgressViewProps {
  profile: UserProfile;
  plan: WeeklyPlan;
  checkIns: DailyCheckIn[];
  todayCheckIn: DailyCheckIn;
  feedbackEvents: FeedbackEvent[];
  isReplanning: boolean;
  errorMessage: string | null;
  onSaveCheckIn: (updated: DailyCheckIn) => void;
  onTriggerReplan: () => void;
  onRetryLastAction: () => void;
}

const SLOTS: MealSlot[] = ["breakfast", "lunch", "snack", "dinner"];

export const ProgressView: React.FC<ProgressViewProps> = ({
  profile,
  plan,
  checkIns,
  todayCheckIn,
  feedbackEvents,
  isReplanning,
  errorMessage,
  onSaveCheckIn,
  onTriggerReplan,
  onRetryLastAction,
}) => {
  const [weightKg, setWeightKg] = useState<string>(String(todayCheckIn.weightKg));
  const [energyLevel, setEnergyLevel] = useState<1 | 2 | 3 | 4 | 5>(
    todayCheckIn.energyLevel
  );
  const [hungerLevel, setHungerLevel] = useState<1 | 2 | 3 | 4 | 5>(
    todayCheckIn.hungerLevel
  );
  const [mealStatus, setMealStatus] = useState<
    Record<string, "followed" | "skipped" | "pending">
  >(todayCheckIn.mealStatus);
  const [notes, setNotes] = useState(todayCheckIn.notes || "");
  const [savedNotice, setSavedNotice] = useState(false);

  const adherence = calculateAdherenceScore(checkIns);
  const streak = calculateStreakDays(checkIns);

  const chartData = checkIns.slice(-14).map((c) => {
    const entries = Object.values(c.mealStatus);
    const total = entries.filter((s) => s === "followed" || s === "skipped").length;
    const followed = entries.filter((s) => s === "followed").length;
    return {
      date: c.date.slice(5),
      weight: c.weightKg,
      energy: c.energyLevel,
      hunger: c.hungerLevel,
      adherence: total > 0 ? Math.round((followed / total) * 100) : 0,
    };
  });

  const activeSlots = profile.mealsPerDay === 3
    ? SLOTS.filter((s) => s !== "snack")
    : SLOTS;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedWeight = Number(weightKg);
    const safeWeight =
      Number.isFinite(parsedWeight) && parsedWeight >= 30 && parsedWeight <= 250
        ? Number(parsedWeight.toFixed(1))
        : todayCheckIn.weightKg;

    onSaveCheckIn({
      ...todayCheckIn,
      weightKg: safeWeight,
      energyLevel,
      hungerLevel,
      mealStatus,
      notes: notes.trim() || undefined,
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Daily Check-In + Adaptive Weekly Re-plan Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Daily Check-In Form */}
        <section className="lg:col-span-7 rounded-2xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-6">
          <div className="flex items-baseline justify-between gap-2 mb-4">
            <div>
              <h1 className="text-xl font-bold text-stone-900 dark:text-zinc-100">
                Daily Check-In
              </h1>
              <p className="text-xs text-stone-500 dark:text-zinc-400 mt-0.5">
                Log today&apos;s weight, energy, hunger, and meals so Diet Mate adapts accurately.
              </p>
            </div>
            <span className="text-xs tabular-nums text-stone-500 dark:text-zinc-400">
              {todayCheckIn.date}
            </span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-stone-700 dark:text-zinc-300 mb-1.5">
                  Weight (kg)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="30"
                  max="250"
                  value={weightKg}
                  onChange={(e) => setWeightKg(e.target.value)}
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-stone-200 dark:border-zinc-700 bg-stone-50 dark:bg-zinc-950 text-sm tabular-nums text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 dark:text-zinc-300 mb-1.5">
                  Energy Level (1–5)
                </label>
                <div className="grid grid-cols-5 gap-1">
                  {([1, 2, 3, 4, 5] as const).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setEnergyLevel(lvl)}
                      className={`min-h-[42px] rounded-xl text-sm font-medium tabular-nums transition-colors cursor-pointer ${
                        energyLevel === lvl
                          ? "bg-emerald-600 text-white"
                          : "border border-stone-200 dark:border-zinc-700 text-stone-700 dark:text-zinc-300 hover:bg-stone-50 dark:hover:bg-zinc-800"
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 dark:text-zinc-300 mb-1.5">
                  Hunger Level (1–5)
                </label>
                <div className="grid grid-cols-5 gap-1">
                  {([1, 2, 3, 4, 5] as const).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setHungerLevel(lvl)}
                      className={`min-h-[42px] rounded-xl text-sm font-medium tabular-nums transition-colors cursor-pointer ${
                        hungerLevel === lvl
                          ? "bg-amber-600 text-white"
                          : "border border-stone-200 dark:border-zinc-700 text-stone-700 dark:text-zinc-300 hover:bg-stone-50 dark:hover:bg-zinc-800"
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Meal adherence toggles */}
            <div>
              <label className="block text-xs font-medium text-stone-700 dark:text-zinc-300 mb-2">
                Meals Followed Today
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {activeSlots.map((slot) => {
                  const st = mealStatus[slot] || "pending";
                  return (
                    <div
                      key={slot}
                      className="rounded-xl border border-stone-200 dark:border-zinc-800 p-2.5 flex flex-col gap-2"
                    >
                      <span className="text-xs font-semibold capitalize text-stone-800 dark:text-zinc-200">
                        {slot}
                      </span>
                      <div className="grid grid-cols-2 gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            setMealStatus((prev) => ({ ...prev, [slot]: "followed" }))
                          }
                          className={`min-h-[34px] rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                            st === "followed"
                              ? "bg-emerald-600 text-white"
                              : "bg-stone-100 dark:bg-zinc-800 text-stone-600 dark:text-zinc-400"
                          }`}
                        >
                          Done
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setMealStatus((prev) => ({ ...prev, [slot]: "skipped" }))
                          }
                          className={`min-h-[34px] rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                            st === "skipped"
                              ? "bg-amber-600 text-white"
                              : "bg-stone-100 dark:bg-zinc-800 text-stone-600 dark:text-zinc-400"
                          }`}
                        >
                          Skip
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-700 dark:text-zinc-300 mb-1.5">
                Notes (optional)
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g., Ate dinner late, felt energetic after morning walk..."
                className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-stone-200 dark:border-zinc-700 bg-stone-50 dark:bg-zinc-950 text-sm text-stone-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="submit"
                className="min-h-[42px] px-5 py-2 rounded-xl bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700 cursor-pointer"
              >
                Save Check-In
              </button>
              {savedNotice && (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="w-4 h-4" />
                  Check-in saved to your progress log
                </span>
              )}
            </div>
          </form>
        </section>

        {/* Adaptive Weekly Re-Plan Engine Card */}
        <section className="lg:col-span-5 rounded-2xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-6 flex flex-col justify-between">
          <div className="space-y-4">
            <div>
              <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                Adaptive Engine
              </p>
              <h2 className="text-lg font-bold text-stone-900 dark:text-zinc-100 mt-0.5">
                Weekly Re-Plan &amp; Insights
              </h2>
            </div>

            <div className="grid grid-cols-3 gap-3 py-3 border-y border-stone-100 dark:border-zinc-800">
              <div>
                <p className="text-xs text-stone-500 dark:text-zinc-400">Adherence</p>
                <p className="text-lg font-bold tabular-nums text-stone-900 dark:text-zinc-100">
                  {adherence}%
                </p>
              </div>
              <div>
                <p className="text-xs text-stone-500 dark:text-zinc-400">Streak</p>
                <p className="text-lg font-bold tabular-nums text-stone-900 dark:text-zinc-100">
                  {streak} days
                </p>
              </div>
              <div>
                <p className="text-xs text-stone-500 dark:text-zinc-400">Swaps Logged</p>
                <p className="text-lg font-bold tabular-nums text-stone-900 dark:text-zinc-100">
                  {feedbackEvents.length}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-stone-700 dark:text-zinc-300">
                Latest Adaptation Explanation
              </p>
              <p className="text-sm text-stone-600 dark:text-zinc-400 leading-relaxed">
                {plan.adaptationSummary ||
                  "Log check-ins and meal feedback to let Diet Mate recalibrate your calories, macros, and prep times."}
              </p>
            </div>

            {errorMessage && (
              <div className="rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 p-3 flex items-center justify-between gap-2 text-xs text-red-700 dark:text-red-300">
                <span className="inline-flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  {errorMessage}
                </span>
                <button
                  type="button"
                  onClick={onRetryLastAction}
                  className="font-semibold underline shrink-0 cursor-pointer"
                >
                  Retry
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onTriggerReplan}
            disabled={isReplanning}
            className="mt-5 w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700 disabled:opacity-60 inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${isReplanning ? "animate-spin" : ""}`} />
            {isReplanning
              ? "Analyzing Check-Ins & Adapting..."
              : "Run Adaptive Weekly Re-Plan"}
          </button>
        </section>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weight Trend Chart */}
        <section className="rounded-2xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-6">
          <div className="flex items-baseline justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold text-stone-900 dark:text-zinc-100">
                Weight Trend (kg)
              </h2>
              <p className="text-xs text-stone-500 dark:text-zinc-400">
                Target weight: {profile.targetWeightKg} kg
              </p>
            </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.15} />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} stroke="#78716c" />
                <YAxis
                  domain={["dataMin - 1.5", "dataMax + 1.5"]}
                  tick={{ fontSize: 12 }}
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
                  label={{ value: "Goal", fontSize: 11, fill: "#10b981" }}
                />
                <Line
                  type="monotone"
                  dataKey="weight"
                  name="Weight (kg)"
                  stroke="#059669"
                  strokeWidth={2.5}
                  dot={{ r: 3.5, fill: "#059669" }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Adherence & Energy Chart */}
        <section className="rounded-2xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-6">
          <div className="flex items-baseline justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold text-stone-900 dark:text-zinc-100">
                Daily Adherence (%)
              </h2>
              <p className="text-xs text-stone-500 dark:text-zinc-400">
                Percentage of planned meals followed each day
              </p>
            </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.15} />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} stroke="#78716c" />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} stroke="#78716c" />
                <Tooltip
                  contentStyle={{
                    borderRadius: "12px",
                    fontSize: "12px",
                    border: "1px solid #e7e5e4",
                  }}
                />
                <Bar
                  dataKey="adherence"
                  name="Adherence %"
                  fill="#059669"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>
    </div>
  );
};
