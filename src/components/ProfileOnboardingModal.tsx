import React, { useMemo, useState } from "react";
import { RotateCcw, Sparkles, X } from "lucide-react";
import type {
  ActivityLevel,
  BudgetLevel,
  DietType,
  Gender,
  GoalType,
  UserProfile,
} from "../types";
import {
  ACTIVITY_LABELS,
  DIET_LABELS,
  GOAL_LABELS,
  calculateNutritionTargets,
  getBmiCategory,
} from "../utils/nutrition";

interface ProfileOnboardingModalProps {
  profile: UserProfile;
  isOpen: boolean;
  isGenerating: boolean;
  onClose: () => void;
  onSaveProfile: (updated: UserProfile, generatePlanAfterSave: boolean) => void;
  onResetDemo: () => void;
}

const COMMON_ALLERGIES = [
  "Peanuts",
  "Tree nuts",
  "Dairy",
  "Gluten",
  "Soy",
  "Shellfish",
  "Sesame",
];

const CUISINE_OPTIONS = [
  "North Indian",
  "South Indian",
  "Mediterranean",
  "Pan-Asian",
  "Continental",
  "Mexican",
];

export const ProfileOnboardingModal: React.FC<ProfileOnboardingModalProps> = ({
  profile,
  isOpen,
  isGenerating,
  onClose,
  onSaveProfile,
  onResetDemo,
}) => {
  const [name, setName] = useState(profile.name);
  const [age, setAge] = useState(profile.age);
  const [gender, setGender] = useState<Gender>(profile.gender);
  const [heightCm, setHeightCm] = useState(profile.heightCm);
  const [weightKg, setWeightKg] = useState(profile.weightKg);
  const [targetWeightKg, setTargetWeightKg] = useState(profile.targetWeightKg);
  const [activityLevel, setActivityLevel] = useState<ActivityLevel>(
    profile.activityLevel
  );
  const [goal, setGoal] = useState<GoalType>(profile.goal);
  const [dietType, setDietType] = useState<DietType>(profile.dietType);
  const [allergies, setAllergies] = useState<string[]>(profile.allergies);
  const [customAllergy, setCustomAllergy] = useState("");
  const [avoidText, setAvoidText] = useState(profile.avoidFoods.join(", "));
  const [cuisines, setCuisines] = useState<string[]>(profile.cuisinePreferences);
  const [budgetLevel, setBudgetLevel] = useState<BudgetLevel>(profile.budgetLevel);
  const [mealsPerDay, setMealsPerDay] = useState<3 | 4>(profile.mealsPerDay);
  const [cookingTimeMinutes, setCookingTimeMinutes] = useState(
    profile.cookingTimeMinutes
  );

  const liveStats = useMemo(
    () =>
      calculateNutritionTargets({
        weightKg: Number(weightKg) || 65,
        heightCm: Number(heightCm) || 168,
        age: Number(age) || 28,
        gender,
        activityLevel,
        goal,
        dietType,
      }),
    [weightKg, heightCm, age, gender, activityLevel, goal, dietType]
  );

  if (!isOpen) return null;

  const toggleAllergy = (item: string) => {
    setAllergies((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  const addCustomAllergy = () => {
    const trimmed = customAllergy.trim();
    if (!trimmed) return;
    if (!allergies.includes(trimmed)) {
      setAllergies((prev) => [...prev, trimmed]);
    }
    setCustomAllergy("");
  };

  const toggleCuisine = (c: string) => {
    setCuisines((prev) =>
      prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]
    );
  };

  const buildUpdatedProfile = (): UserProfile => ({
    ...profile,
    name: name.trim() || "Friend",
    age: Math.max(16, Math.min(95, Number(age) || 28)),
    gender,
    heightCm: Math.max(120, Math.min(230, Number(heightCm) || 168)),
    weightKg: Math.max(35, Math.min(250, Number(weightKg) || 68)),
    targetWeightKg: Math.max(35, Math.min(250, Number(targetWeightKg) || 64)),
    activityLevel,
    goal,
    dietType,
    allergies,
    avoidFoods: avoidText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
    cuisinePreferences: cuisines.length ? cuisines : ["North Indian"],
    budgetLevel,
    mealsPerDay,
    cookingTimeMinutes,
    bmi: liveStats.bmi,
    bmr: liveStats.bmr,
    targets: liveStats.targets,
    onboardingCompleted: true,
  });

  const minFloor = gender === "male" ? 1500 : 1200;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Profile and Nutrition Targets"
    >
      <div className="w-full max-w-3xl rounded-3xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-stone-100 dark:border-zinc-800 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-stone-900 dark:text-zinc-100">
              Profile &amp; Nutrition Targets
            </h2>
            <p className="text-xs text-stone-500 dark:text-zinc-400">
              Updates your BMI, BMR, daily macro goals, and AI meal safety filters.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close profile editor"
            className="min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center text-stone-500 hover:bg-stone-100 dark:hover:bg-zinc-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Live Auto-Calculated Metrics Banner */}
          <div className="rounded-2xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/60 dark:bg-emerald-950/20 p-4 grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <p className="text-xs text-stone-500 dark:text-zinc-400">BMI</p>
              <p className="text-lg font-bold tabular-nums text-stone-900 dark:text-zinc-100">
                {liveStats.bmi}{" "}
                <span className="text-xs font-normal text-emerald-700 dark:text-emerald-400">
                  ({getBmiCategory(liveStats.bmi)})
                </span>
              </p>
            </div>
            <div>
              <p className="text-xs text-stone-500 dark:text-zinc-400">BMR</p>
              <p className="text-lg font-bold tabular-nums text-stone-900 dark:text-zinc-100">
                {liveStats.bmr} kcal
              </p>
            </div>
            <div>
              <p className="text-xs text-stone-500 dark:text-zinc-400">Daily Target</p>
              <p className="text-lg font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
                {liveStats.targets.calories} kcal
              </p>
            </div>
            <div>
              <p className="text-xs text-stone-500 dark:text-zinc-400">Macro Split</p>
              <p className="text-xs font-semibold tabular-nums text-stone-800 dark:text-zinc-200 mt-1">
                {liveStats.targets.protein}g P · {liveStats.targets.carbs}g C ·{" "}
                {liveStats.targets.fat}g F
              </p>
            </div>
            <p className="col-span-2 sm:col-span-4 text-[11px] text-stone-500 dark:text-zinc-400">
              Safety floor active: targets never drop below {minFloor.toLocaleString()} kcal/day.
            </p>
          </div>

          {/* Basic Info */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-stone-700 dark:text-zinc-300 mb-1">
                Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full min-h-[42px] px-3 rounded-xl border border-stone-200 dark:border-zinc-700 bg-stone-50 dark:bg-zinc-950 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-700 dark:text-zinc-300 mb-1">
                Age
              </label>
              <input
                type="number"
                min={16}
                max={95}
                value={age}
                onChange={(e) => setAge(Number(e.target.value))}
                className="w-full min-h-[42px] px-3 rounded-xl border border-stone-200 dark:border-zinc-700 bg-stone-50 dark:bg-zinc-950 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-700 dark:text-zinc-300 mb-1">
                Gender
              </label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value as Gender)}
                className="w-full min-h-[42px] px-3 rounded-xl border border-stone-200 dark:border-zinc-700 bg-stone-50 dark:bg-zinc-950 text-sm"
              >
                <option value="female">Female</option>
                <option value="male">Male</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>

          {/* Body Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-stone-700 dark:text-zinc-300 mb-1">
                Height (cm)
              </label>
              <input
                type="number"
                min={120}
                max={230}
                value={heightCm}
                onChange={(e) => setHeightCm(Number(e.target.value))}
                className="w-full min-h-[42px] px-3 rounded-xl border border-stone-200 dark:border-zinc-700 bg-stone-50 dark:bg-zinc-950 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-700 dark:text-zinc-300 mb-1">
                Current Weight (kg)
              </label>
              <input
                type="number"
                step="0.1"
                min={35}
                max={250}
                value={weightKg}
                onChange={(e) => setWeightKg(Number(e.target.value))}
                className="w-full min-h-[42px] px-3 rounded-xl border border-stone-200 dark:border-zinc-700 bg-stone-50 dark:bg-zinc-950 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-700 dark:text-zinc-300 mb-1">
                Target Weight (kg)
              </label>
              <input
                type="number"
                step="0.1"
                min={35}
                max={250}
                value={targetWeightKg}
                onChange={(e) => setTargetWeightKg(Number(e.target.value))}
                className="w-full min-h-[42px] px-3 rounded-xl border border-stone-200 dark:border-zinc-700 bg-stone-50 dark:bg-zinc-950 text-sm tabular-nums"
              />
            </div>
          </div>

          {/* Goal, Activity & Diet */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-stone-700 dark:text-zinc-300 mb-1">
                Primary Goal
              </label>
              <select
                value={goal}
                onChange={(e) => setGoal(e.target.value as GoalType)}
                className="w-full min-h-[42px] px-3 rounded-xl border border-stone-200 dark:border-zinc-700 bg-stone-50 dark:bg-zinc-950 text-sm"
              >
                {(Object.keys(GOAL_LABELS) as GoalType[]).map((g) => (
                  <option key={g} value={g}>
                    {GOAL_LABELS[g]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-700 dark:text-zinc-300 mb-1">
                Activity Level
              </label>
              <select
                value={activityLevel}
                onChange={(e) => setActivityLevel(e.target.value as ActivityLevel)}
                className="w-full min-h-[42px] px-3 rounded-xl border border-stone-200 dark:border-zinc-700 bg-stone-50 dark:bg-zinc-950 text-sm"
              >
                {(Object.keys(ACTIVITY_LABELS) as ActivityLevel[]).map((a) => (
                  <option key={a} value={a}>
                    {ACTIVITY_LABELS[a]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-700 dark:text-zinc-300 mb-1">
                Diet Type
              </label>
              <select
                value={dietType}
                onChange={(e) => setDietType(e.target.value as DietType)}
                className="w-full min-h-[42px] px-3 rounded-xl border border-stone-200 dark:border-zinc-700 bg-stone-50 dark:bg-zinc-950 text-sm"
              >
                {(Object.keys(DIET_LABELS) as DietType[]).map((d) => (
                  <option key={d} value={d}>
                    {DIET_LABELS[d]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Budget, Meals Per Day, Cooking Time */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-stone-700 dark:text-zinc-300 mb-1">
                Budget Level
              </label>
              <select
                value={budgetLevel}
                onChange={(e) => setBudgetLevel(e.target.value as BudgetLevel)}
                className="w-full min-h-[42px] px-3 rounded-xl border border-stone-200 dark:border-zinc-700 bg-stone-50 dark:bg-zinc-950 text-sm"
              >
                <option value="budget">Budget-friendly</option>
                <option value="moderate">Moderate</option>
                <option value="flexible">Flexible</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-700 dark:text-zinc-300 mb-1">
                Meals Per Day
              </label>
              <div className="grid grid-cols-2 gap-2">
                {([3, 4] as const).map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setMealsPerDay(n)}
                    className={`min-h-[42px] rounded-xl text-sm font-medium cursor-pointer ${
                      mealsPerDay === n
                        ? "bg-emerald-600 text-white"
                        : "border border-stone-200 dark:border-zinc-700 text-stone-700 dark:text-zinc-300"
                    }`}
                  >
                    {n} Meals
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-700 dark:text-zinc-300 mb-1">
                Max Cooking Time (min)
              </label>
              <input
                type="number"
                min={10}
                max={90}
                step={5}
                value={cookingTimeMinutes}
                onChange={(e) => setCookingTimeMinutes(Number(e.target.value))}
                className="w-full min-h-[42px] px-3 rounded-xl border border-stone-200 dark:border-zinc-700 bg-stone-50 dark:bg-zinc-950 text-sm tabular-nums"
              />
            </div>
          </div>

          {/* Cuisine Preferences */}
          <div>
            <label className="block text-xs font-medium text-stone-700 dark:text-zinc-300 mb-2">
              Cuisine Preferences (select one or more)
            </label>
            <div className="flex flex-wrap gap-2">
              {CUISINE_OPTIONS.map((c) => {
                const active = cuisines.includes(c);
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => toggleCuisine(c)}
                    className={`min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? "bg-emerald-600 text-white"
                        : "border border-stone-200 dark:border-zinc-700 text-stone-700 dark:text-zinc-300 hover:bg-stone-50 dark:hover:bg-zinc-800"
                    }`}
                  >
                    {c}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Allergies */}
          <div>
            <label className="block text-xs font-medium text-stone-700 dark:text-zinc-300 mb-2">
              Allergies (strictly excluded from every recipe)
            </label>
            <div className="flex flex-wrap gap-2 mb-2.5">
              {COMMON_ALLERGIES.map((a) => {
                const active = allergies.includes(a);
                return (
                  <button
                    key={a}
                    type="button"
                    onClick={() => toggleAllergy(a)}
                    className={`min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? "bg-red-600 text-white"
                        : "border border-stone-200 dark:border-zinc-700 text-stone-700 dark:text-zinc-300 hover:bg-stone-50 dark:hover:bg-zinc-800"
                    }`}
                  >
                    {a}
                  </button>
                );
              })}
              {allergies
                .filter((a) => !COMMON_ALLERGIES.includes(a))
                .map((custom) => (
                  <button
                    key={custom}
                    type="button"
                    onClick={() => toggleAllergy(custom)}
                    className="min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-medium bg-red-600 text-white cursor-pointer"
                  >
                    {custom} ×
                  </button>
                ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={customAllergy}
                onChange={(e) => setCustomAllergy(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addCustomAllergy();
                  }
                }}
                placeholder="Add another allergy..."
                className="flex-1 min-h-[38px] px-3 rounded-xl border border-stone-200 dark:border-zinc-700 bg-stone-50 dark:bg-zinc-950 text-xs"
              />
              <button
                type="button"
                onClick={addCustomAllergy}
                className="min-h-[38px] px-3 rounded-xl border border-stone-200 dark:border-zinc-700 text-xs font-medium hover:bg-stone-50 dark:hover:bg-zinc-800 cursor-pointer"
              >
                Add
              </button>
            </div>
          </div>

          {/* Foods to Avoid */}
          <div>
            <label className="block text-xs font-medium text-stone-700 dark:text-zinc-300 mb-1">
              Foods to Avoid (comma-separated)
            </label>
            <input
              type="text"
              value={avoidText}
              onChange={(e) => setAvoidText(e.target.value)}
              placeholder="e.g., Refined sugar, Deep-fried snacks, Mushrooms"
              className="w-full min-h-[42px] px-3.5 rounded-xl border border-stone-200 dark:border-zinc-700 bg-stone-50 dark:bg-zinc-950 text-sm"
            />
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-stone-100 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-3 bg-stone-50/60 dark:bg-zinc-950/40">
          <button
            type="button"
            onClick={() => {
              onResetDemo();
              onClose();
            }}
            className="min-h-[40px] px-3 py-2 rounded-xl text-xs font-medium text-stone-600 dark:text-zinc-400 hover:bg-stone-100 dark:hover:bg-zinc-800 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Demo Data
          </button>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                onSaveProfile(buildUpdatedProfile(), false);
                onClose();
              }}
              className="min-h-[42px] px-4 py-2 rounded-xl border border-stone-200 dark:border-zinc-700 text-sm font-medium text-stone-800 dark:text-zinc-200 hover:bg-stone-100 dark:hover:bg-zinc-800 cursor-pointer"
            >
              Save Profile Only
            </button>
            <button
              type="button"
              disabled={isGenerating}
              onClick={() => {
                onSaveProfile(buildUpdatedProfile(), true);
                onClose();
              }}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700 disabled:opacity-60 inline-flex items-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              Save &amp; Generate AI Week
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
