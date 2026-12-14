import type {
  ActivityLevel,
  DailyCheckIn,
  Gender,
  GoalType,
  GroceryCategory,
  MacroTargets,
  UserProfile,
  WeeklyPlan,
} from "../types";

export const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

export const ACTIVITY_LABELS: Record<ActivityLevel, string> = {
  sedentary: "Sedentary (desk job, minimal exercise)",
  light: "Lightly Active (1–3 workouts/week)",
  moderate: "Moderately Active (3–5 workouts/week)",
  active: "Active (6–7 workouts/week)",
  very_active: "Very Active (physical job + daily training)",
};

export const GOAL_LABELS: Record<GoalType, string> = {
  lose_weight: "Lose Weight",
  maintain: "Maintain Weight",
  gain_muscle: "Gain Muscle",
};

export const DIET_LABELS: Record<UserProfile["dietType"], string> = {
  vegetarian: "Vegetarian",
  vegan: "Vegan",
  eggetarian: "Eggetarian",
  non_vegetarian: "Non-Vegetarian",
  keto: "Keto",
  pescatarian: "Pescatarian",
};

export function calculateBMI(weightKg: number, heightCm: number): number {
  if (!weightKg || !heightCm) return 22;
  const heightM = heightCm / 100;
  return Number((weightKg / (heightM * heightM)).toFixed(1));
}

export function getBmiCategory(bmi: number): string {
  if (bmi < 18.5) return "Underweight";
  if (bmi < 25) return "Healthy";
  if (bmi < 30) return "Overweight";
  return "Elevated";
}

/**
 * Mifflin-St Jeor Equation for BMR
 */
export function calculateBMR(
  weightKg: number,
  heightCm: number,
  age: number,
  gender: Gender
): number {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  if (gender === "male") return Math.round(base + 5);
  if (gender === "female") return Math.round(base - 161);
  return Math.round(base - 78);
}

/**
 * Computes safe daily calorie and macro targets enforcing minimum calorie safety floors:
 * 1,200 kcal/day for women/other and 1,500 kcal/day for men.
 */
export function calculateNutritionTargets(params: {
  weightKg: number;
  heightCm: number;
  age: number;
  gender: Gender;
  activityLevel: ActivityLevel;
  goal: GoalType;
  dietType: UserProfile["dietType"];
}): { bmi: number; bmr: number; targets: MacroTargets } {
  const bmi = calculateBMI(params.weightKg, params.heightCm);
  const bmr = calculateBMR(params.weightKg, params.heightCm, params.age, params.gender);
  const tdee = bmr * ACTIVITY_MULTIPLIERS[params.activityLevel];

  let targetCalories = tdee;
  if (params.goal === "lose_weight") {
    targetCalories = tdee - 450;
  } else if (params.goal === "gain_muscle") {
    targetCalories = tdee + 300;
  }

  // Strict safety floor
  const minSafe = params.gender === "male" ? 1500 : 1200;
  const calories = Math.max(minSafe, Math.round(targetCalories / 10) * 10);

  // Macro distribution tailored by goal and diet type
  let proteinRatio = 0.25;
  let fatRatio = 0.28;
  let carbsRatio = 0.47;

  if (params.dietType === "keto") {
    proteinRatio = 0.25;
    fatRatio = 0.65;
    carbsRatio = 0.1;
  } else if (params.goal === "gain_muscle") {
    proteinRatio = 0.3;
    fatRatio = 0.25;
    carbsRatio = 0.45;
  } else if (params.goal === "lose_weight") {
    proteinRatio = 0.3;
    fatRatio = 0.28;
    carbsRatio = 0.42;
  }

  const protein = Math.round((calories * proteinRatio) / 4);
  const fat = Math.round((calories * fatRatio) / 9);
  const carbs = Math.round((calories * carbsRatio) / 4);

  return {
    bmi,
    bmr,
    targets: { calories, protein, carbs, fat },
  };
}

export interface AggregatedGroceryItem {
  key: string;
  item: string;
  quantities: string[];
  category: GroceryCategory;
  mealNames: string[];
}

export function buildGroceryList(plan: WeeklyPlan): Record<GroceryCategory, AggregatedGroceryItem[]> {
  const grouped: Record<GroceryCategory, AggregatedGroceryItem[]> = {
    Produce: [],
    "Grains & Legumes": [],
    "Dairy & Alternatives": [],
    Proteins: [],
    "Spices & Pantry": [],
    Other: [],
  };

  const map = new Map<string, AggregatedGroceryItem>();

  for (const day of plan.days) {
    for (const meal of day.meals) {
      for (const ing of meal.ingredients) {
        const normalizedName = ing.item.trim().toLowerCase();
        const key = `${ing.category}::${normalizedName}`;
        const existing = map.get(key);
        if (existing) {
          if (ing.quantity && !existing.quantities.includes(ing.quantity)) {
            existing.quantities.push(ing.quantity);
          }
          if (!existing.mealNames.includes(meal.name)) {
            existing.mealNames.push(meal.name);
          }
        } else {
          const entry: AggregatedGroceryItem = {
            key,
            item: ing.item.trim(),
            quantities: ing.quantity ? [ing.quantity] : [],
            category: ing.category in grouped ? ing.category : "Other",
            mealNames: [meal.name],
          };
          map.set(key, entry);
        }
      }
    }
  }

  for (const entry of map.values()) {
    grouped[entry.category].push(entry);
  }

  for (const cat of Object.keys(grouped) as GroceryCategory[]) {
    grouped[cat].sort((a, b) => a.item.localeCompare(b.item));
  }

  return grouped;
}

export function calculateAdherenceScore(checkIns: DailyCheckIn[]): number {
  let followed = 0;
  let total = 0;
  for (const c of checkIns.slice(-7)) {
    for (const status of Object.values(c.mealStatus)) {
      if (status === "followed" || status === "skipped") {
        total++;
        if (status === "followed") followed++;
      }
    }
  }
  if (total === 0) return 0;
  return Math.round((followed / total) * 100);
}

export function calculateStreakDays(checkIns: DailyCheckIn[]): number {
  if (checkIns.length === 0) return 0;
  const sorted = [...checkIns].sort((a, b) => b.date.localeCompare(a.date));
  let streak = 0;
  for (const c of sorted) {
    const statuses = Object.values(c.mealStatus);
    const hasFollowed = statuses.some((s) => s === "followed");
    if (hasFollowed) {
      streak++;
    } else {
      break;
    }
  }
  return streak;
}

export function getTodayDayIndex(): number {
  // Map JS Date.getDay() (0=Sun..6=Sat) to Monday-first 0..6
  const jsDay = new Date().getDay();
  return jsDay === 0 ? 6 : jsDay - 1;
}

export function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function getRelativeIsoDate(daysOffset: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
