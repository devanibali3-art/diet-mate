import React, { useMemo, useState } from "react";
import { Check, RotateCcw, Search, ShoppingBag } from "lucide-react";
import type { GroceryCategory, WeeklyPlan } from "../types";
import { buildGroceryList } from "../utils/nutrition";

interface GroceryViewProps {
  plan: WeeklyPlan;
  checkedMap: Record<string, boolean>;
  onToggleItem: (key: string) => void;
  onClearChecked: () => void;
}

const CATEGORY_ORDER: GroceryCategory[] = [
  "Produce",
  "Proteins",
  "Dairy & Alternatives",
  "Grains & Legumes",
  "Spices & Pantry",
  "Other",
];

export const GroceryView: React.FC<GroceryViewProps> = ({
  plan,
  checkedMap,
  onToggleItem,
  onClearChecked,
}) => {
  const [search, setSearch] = useState("");
  const [filterMode, setFilterMode] = useState<"all" | "remaining">("all");

  const grouped = useMemo(() => buildGroceryList(plan), [plan]);

  const { totalCount, checkedCount } = useMemo(() => {
    let total = 0;
    let checked = 0;
    for (const cat of CATEGORY_ORDER) {
      for (const item of grouped[cat]) {
        total++;
        if (checkedMap[item.key]) checked++;
      }
    }
    return { totalCount: total, checkedCount: checked };
  }, [grouped, checkedMap]);

  const query = search.trim().toLowerCase();

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <section className="rounded-2xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
              Auto-synced from {plan.weekLabel}
            </p>
            <h1 className="text-xl sm:text-2xl font-bold text-stone-900 dark:text-zinc-100 mt-0.5">
              Weekly Grocery List
            </h1>
            <p className="text-sm tabular-nums text-stone-600 dark:text-zinc-400 mt-1">
              {checkedCount} of {totalCount} items checked
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 p-1 rounded-xl bg-stone-100 dark:bg-zinc-800">
              <button
                type="button"
                onClick={() => setFilterMode("all")}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  filterMode === "all"
                    ? "bg-white dark:bg-zinc-900 text-stone-900 dark:text-zinc-100 shadow-xs"
                    : "text-stone-600 dark:text-zinc-400"
                }`}
              >
                All ({totalCount})
              </button>
              <button
                type="button"
                onClick={() => setFilterMode("remaining")}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  filterMode === "remaining"
                    ? "bg-white dark:bg-zinc-900 text-stone-900 dark:text-zinc-100 shadow-xs"
                    : "text-stone-600 dark:text-zinc-400"
                }`}
              >
                Remaining ({totalCount - checkedCount})
              </button>
            </div>

            {checkedCount > 0 && (
              <button
                type="button"
                onClick={onClearChecked}
                className="min-h-[38px] px-3 py-1.5 rounded-xl border border-stone-200 dark:border-zinc-700 text-xs font-medium text-stone-700 dark:text-zinc-300 hover:bg-stone-50 dark:hover:bg-zinc-800 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Search Input */}
        <div className="mt-4 relative">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search ingredients (e.g., paneer, spinach, oats)..."
            className="w-full min-h-[42px] pl-10 pr-4 py-2 rounded-xl border border-stone-200 dark:border-zinc-700 bg-stone-50 dark:bg-zinc-950 text-sm text-stone-900 dark:text-zinc-100 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
      </section>

      {/* Categorized Sections */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {CATEGORY_ORDER.map((category) => {
          const items = grouped[category].filter((item) => {
            if (filterMode === "remaining" && checkedMap[item.key]) return false;
            if (query && !item.item.toLowerCase().includes(query)) return false;
            return true;
          });

          if (items.length === 0) return null;

          return (
            <section
              key={category}
              className="rounded-2xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5"
            >
              <div className="flex items-baseline justify-between pb-3 border-b border-stone-100 dark:border-zinc-800">
                <h2 className="text-base font-semibold text-stone-900 dark:text-zinc-100">
                  {category}
                </h2>
                <span className="text-xs tabular-nums text-stone-500 dark:text-zinc-400">
                  {items.length} items
                </span>
              </div>

              <ul className="divide-y divide-stone-100 dark:divide-zinc-800/70 mt-1">
                {items.map((entry) => {
                  const isChecked = !!checkedMap[entry.key];
                  return (
                    <li key={entry.key}>
                      <button
                        type="button"
                        onClick={() => onToggleItem(entry.key)}
                        className="w-full min-h-[48px] py-2.5 flex items-start gap-3 text-left group cursor-pointer"
                      >
                        <span
                          className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                            isChecked
                              ? "bg-emerald-600 border-emerald-600 text-white"
                              : "border-stone-300 dark:border-zinc-600 group-hover:border-emerald-500"
                          }`}
                        >
                          {isChecked && <Check className="w-3.5 h-3.5" />}
                        </span>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-baseline justify-between gap-2">
                            <span
                              className={`text-sm font-medium ${
                                isChecked
                                  ? "line-through text-stone-400 dark:text-zinc-500"
                                  : "text-stone-900 dark:text-zinc-100"
                              }`}
                            >
                              {entry.item}
                            </span>
                            <span className="text-xs tabular-nums text-stone-500 dark:text-zinc-400 shrink-0">
                              {entry.quantities.join(" + ")}
                            </span>
                          </div>
                          <p className="text-xs text-stone-500 dark:text-zinc-400 truncate mt-0.5">
                            Used in: {entry.mealNames.slice(0, 2).join(", ")}
                            {entry.mealNames.length > 2
                              ? ` +${entry.mealNames.length - 2} more`
                              : ""}
                          </p>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>

      {/* Empty State */}
      {CATEGORY_ORDER.every(
        (cat) =>
          grouped[cat].filter((item) => {
            if (filterMode === "remaining" && checkedMap[item.key]) return false;
            if (query && !item.item.toLowerCase().includes(query)) return false;
            return true;
          }).length === 0
      ) && (
        <div className="rounded-2xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-10 text-center">
          <ShoppingBag className="w-8 h-8 text-stone-400 mx-auto mb-2" />
          <h3 className="text-base font-semibold text-stone-900 dark:text-zinc-100">
            Nothing left to show here
          </h3>
          <p className="text-sm text-stone-500 dark:text-zinc-400 mt-1">
            {filterMode === "remaining"
              ? "Every grocery item for this week is checked off."
              : "Try clearing your search filter to see all ingredients."}
          </p>
        </div>
      )}
    </div>
  );
};
