export type Gender = 'female' | 'male' | 'other';

export type ActivityLevel =
  | 'sedentary'
  | 'light'
  | 'moderate'
  | 'active'
  | 'very_active';

export type GoalType = 'lose_weight' | 'maintain' | 'gain_muscle';

export type DietType =
  | 'vegetarian'
  | 'vegan'
  | 'eggetarian'
  | 'non_vegetarian'
  | 'keto'
  | 'pescatarian';

export type BudgetLevel = 'budget' | 'moderate' | 'flexible';

export type MealSlot = 'breakfast' | 'lunch' | 'snack' | 'dinner';

export type GroceryCategory =
  | 'Produce'
  | 'Grains & Legumes'
  | 'Dairy & Alternatives'
  | 'Proteins'
  | 'Spices & Pantry'
  | 'Other';

export type MealFeedbackReason =
  | 'swap'
  | 'too_heavy'
  | 'didnt_like'
  | 'not_enough_time';

export interface MacroTargets {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface UserProfile {
  name: string;
  age: number;
  gender: Gender;
  heightCm: number;
  weightKg: number;
  targetWeightKg: number;
  activityLevel: ActivityLevel;
  goal: GoalType;
  dietType: DietType;
  allergies: string[];
  avoidFoods: string[];
  cuisinePreferences: string[];
  budgetLevel: BudgetLevel;
  mealsPerDay: 3 | 4;
  cookingTimeMinutes: number;
  waterGoalGlasses: number;
  bmi: number;
  bmr: number;
  targets: MacroTargets;
  onboardingCompleted: boolean;
}

export interface IngredientItem {
  item: string;
  quantity: string;
  category: GroceryCategory;
}

export interface Meal {
  id: string;
  slot: MealSlot;
  name: string;
  description: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  prepTimeMinutes: number;
  ingredients: IngredientItem[];
  recipeSteps: string[];
  adaptedNote?: string;
}

export interface DayPlan {
  dayIndex: number; // 0 = Monday .. 6 = Sunday
  dayName: string;
  meals: Meal[];
}

export interface AdaptationInsight {
  id: string;
  title: string;
  description: string;
  category: 'schedule' | 'calories' | 'preference' | 'adherence';
}

export interface WeeklyPlan {
  id: string;
  weekLabel: string;
  createdAt: string;
  targets: MacroTargets;
  days: DayPlan[];
  adaptationSummary?: string;
  insights: AdaptationInsight[];
}

export interface DailyCheckIn {
  date: string; // YYYY-MM-DD
  weightKg: number;
  energyLevel: 1 | 2 | 3 | 4 | 5;
  hungerLevel: 1 | 2 | 3 | 4 | 5;
  waterGlasses: number;
  mealStatus: Record<string, 'followed' | 'skipped' | 'pending'>; // keyed by meal slot or meal id
  notes?: string;
}

export interface FeedbackEvent {
  id: string;
  date: string;
  dayIndex: number;
  slot: MealSlot;
  mealName: string;
  reason: MealFeedbackReason;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  suggestedMeal?: {
    name: string;
    description: string;
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    prepTimeMinutes: number;
    ingredients: string[];
  } | null;
}

export type AppTab = 'dashboard' | 'plan' | 'grocery' | 'progress' | 'chat';
