import "dotenv/config";
import express from "express";
import type { Request, Response } from "express";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type } from "@google/genai";
import type {
  UserProfile,
  Meal,
  MealFeedbackReason,
  DailyCheckIn,
  FeedbackEvent,
  ChatMessage,
} from "./src/types.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: "2mb" }));

const MODEL_NAME = "gemini-4-hydrogen";

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    const err = new Error(
      "GEMINI_API_KEY is missing. Please configure it in the Settings > Secrets panel."
    ) as Error & { statusCode?: number };
    err.statusCode = 400;
    throw err;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function getMinimumSafeCalories(gender: UserProfile["gender"]): number {
  return gender === "male" ? 1500 : 1200;
}

function clampTargets(
  targets: { calories: number; protein: number; carbs: number; fat: number },
  gender: UserProfile["gender"]
) {
  const minCal = getMinimumSafeCalories(gender);
  const calories = Math.max(minCal, Math.round(targets.calories));
  const protein = Math.max(40, Math.round(targets.protein));
  const fat = Math.max(25, Math.round(targets.fat));
  const carbs = Math.max(40, Math.round(targets.carbs));
  return { calories, protein, carbs, fat };
}

const INGREDIENT_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    item: { type: Type.STRING, description: "Ingredient name, concise and clear" },
    quantity: { type: Type.STRING, description: "Practical quantity with unit, e.g. '150 g' or '1 cup'" },
    category: {
      type: Type.STRING,
      enum: [
        "Produce",
        "Grains & Legumes",
        "Dairy & Alternatives",
        "Proteins",
        "Spices & Pantry",
        "Other",
      ],
    },
  },
  required: ["item", "quantity", "category"],
};

const MEAL_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    slot: {
      type: Type.STRING,
      enum: ["breakfast", "lunch", "snack", "dinner"],
    },
    name: { type: Type.STRING },
    description: { type: Type.STRING, description: "1-2 appetizing sentences describing the dish" },
    calories: { type: Type.INTEGER },
    protein: { type: Type.INTEGER, description: "Protein in grams" },
    carbs: { type: Type.INTEGER, description: "Carbohydrates in grams" },
    fat: { type: Type.INTEGER, description: "Fat in grams" },
    prepTimeMinutes: { type: Type.INTEGER },
    ingredients: {
      type: Type.ARRAY,
      items: INGREDIENT_SCHEMA,
    },
    recipeSteps: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "3 to 5 concise, actionable cooking steps",
    },
    adaptedNote: {
      type: Type.STRING,
      description: "Optional brief note explaining why this meal fits recent feedback",
    },
  },
  required: [
    "slot",
    "name",
    "description",
    "calories",
    "protein",
    "carbs",
    "fat",
    "prepTimeMinutes",
    "ingredients",
    "recipeSteps",
  ],
};

const DAY_PLAN_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    dayIndex: { type: Type.INTEGER, description: "0 for Monday through 6 for Sunday" },
    dayName: { type: Type.STRING, description: "Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, or Sunday" },
    meals: {
      type: Type.ARRAY,
      items: MEAL_SCHEMA,
    },
  },
  required: ["dayIndex", "dayName", "meals"],
};

const WEEKLY_PLAN_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    weekLabel: { type: Type.STRING, description: "Short descriptive label for the week, e.g. 'Balanced Lean Cut · Week 2'" },
    adaptationSummary: { type: Type.STRING, description: "2-3 sentence summary of how this plan is tailored to the user" },
    insights: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          description: { type: Type.STRING },
          category: {
            type: Type.STRING,
            enum: ["schedule", "calories", "preference", "adherence"],
          },
        },
        required: ["title", "description", "category"],
      },
    },
    days: {
      type: Type.ARRAY,
      items: DAY_PLAN_SCHEMA,
    },
  },
  required: ["weekLabel", "adaptationSummary", "insights", "days"],
};

const ADAPT_MEAL_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    meal: MEAL_SCHEMA,
    adaptationNote: {
      type: Type.STRING,
      description: "1 concise sentence explaining what changed and why",
    },
  },
  required: ["meal", "adaptationNote"],
};

const REPLAN_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    adjustedTargets: {
      type: Type.OBJECT,
      properties: {
        calories: { type: Type.INTEGER },
        protein: { type: Type.INTEGER },
        carbs: { type: Type.INTEGER },
        fat: { type: Type.INTEGER },
      },
      required: ["calories", "protein", "carbs", "fat"],
    },
    explanation: {
      type: Type.STRING,
      description: "Clear 2-3 sentence explanation of what changed in calories/macros/meals and why",
    },
    insights: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          description: { type: Type.STRING },
          category: {
            type: Type.STRING,
            enum: ["schedule", "calories", "preference", "adherence"],
          },
        },
        required: ["title", "description", "category"],
      },
    },
    days: {
      type: Type.ARRAY,
      items: DAY_PLAN_SCHEMA,
    },
  },
  required: ["adjustedTargets", "explanation", "insights", "days"],
};

const CHAT_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    reply: {
      type: Type.STRING,
      description: "Helpful, practical nutritionist response tailored to the user profile",
    },
    suggestedMeal: {
      type: Type.OBJECT,
      nullable: true,
      properties: {
        name: { type: Type.STRING },
        description: { type: Type.STRING },
        calories: { type: Type.INTEGER },
        protein: { type: Type.INTEGER },
        carbs: { type: Type.INTEGER },
        fat: { type: Type.INTEGER },
        prepTimeMinutes: { type: Type.INTEGER },
        ingredients: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
      },
      required: [
        "name",
        "description",
        "calories",
        "protein",
        "carbs",
        "fat",
        "prepTimeMinutes",
        "ingredients",
      ],
    },
  },
  required: ["reply"],
};

function buildNutritionistSystemPrompt(profile: UserProfile): string {
  const minCal = getMinimumSafeCalories(profile.gender);
  return [
    "You are Diet Mate, a certified-nutritionist-style adaptive meal planner.",
    "You design realistic, flavorful, budget-aware, culturally grounded meals with accurate calorie and macro estimates.",
    `STRICT DIETARY SAFETY RULES:`,
    `- Diet type: ${profile.dietType}. Never include prohibited foods for this diet.`,
    `- Allergies (MUST NEVER APPEAR, even in trace sauces/garnishes): ${
      profile.allergies.length > 0 ? profile.allergies.join(", ") : "None"
    }.`,
    `- Foods to strictly avoid: ${
      profile.avoidFoods.length > 0 ? profile.avoidFoods.join(", ") : "None"
    }.`,
    `- Minimum daily calorie floor: NEVER recommend fewer than ${minCal} kcal/day.`,
    `- Preferred cuisines: ${
      profile.cuisinePreferences.length > 0
        ? profile.cuisinePreferences.join(", ")
        : "Balanced Indian & Global"
    }.`,
    `- Budget level: ${profile.budgetLevel}. Max typical prep time per meal: ${profile.cookingTimeMinutes} minutes.`,
    `- Meals per day: ${profile.mealsPerDay} (${
      profile.mealsPerDay === 3 ? "breakfast, lunch, dinner" : "breakfast, lunch, snack, dinner"
    }).`,
    "Return strictly valid JSON matching the requested schema. Do not include markdown fences or commentary outside JSON.",
  ].join("\n");
}

async function generateStructuredJson<T>(
  prompt: string,
  systemInstruction: string,
  responseSchema: Record<string, unknown>,
  maxAttempts = 2
): Promise<T> {
  const ai = getAiClient();
  let lastError: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema,
        },
      });

      const raw = (response.text ?? "").trim();
      if (!raw) {
        throw new Error("Empty response returned from Gemini API.");
      }

      // Clean accidental markdown wrappers if any
      const cleaned = raw
        .replace(/^```json\s*/i, "")
        .replace(/^```\s*/i, "")
        .replace(/\s*```$/i, "")
        .trim();

      return JSON.parse(cleaned) as T;
    } catch (err: unknown) {
      lastError = err;
      if (attempt < maxAttempts) {
        await new Promise((r) => setTimeout(r, 600 * attempt));
      }
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error("Failed to generate structured nutrition data.");
}

function handleApiError(res: Response, err: unknown) {
  const errorObj = err as { status?: number; statusCode?: number; message?: string };
  const message = errorObj?.message || "Unexpected error communicating with Gemini API.";
  const status = errorObj?.statusCode || errorObj?.status || 500;

  let friendlyMessage = message;
  if (message.includes("API_KEY_INVALID") || status === 400) {
    friendlyMessage =
      "Gemini API key appears invalid or missing. Check Settings > Secrets to verify GEMINI_API_KEY.";
  } else if (message.includes("PERMISSION_DENIED") || status === 403) {
    friendlyMessage =
      "Permission denied by Gemini API. Please check your API key in Settings > Secrets.";
  } else if (message.includes("RESOURCE_EXHAUSTED") || status === 429) {
    friendlyMessage =
      "Gemini API rate limit reached. Please wait a moment and click Retry.";
  }

  res.status(status >= 400 && status < 600 ? status : 500).json({
    error: friendlyMessage,
    code: String(status),
  });
}

function sanitizeMealsWithIds(
  days: Array<{
    dayIndex: number;
    dayName: string;
    meals: Array<Omit<Meal, "id">>;
  }>,
  prefix: string
) {
  const dayNames = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
  ];
  return days.slice(0, 7).map((d, idx) => ({
    dayIndex: idx,
    dayName: d.dayName || dayNames[idx],
    meals: (d.meals || []).map((m, mIdx) => ({
      ...m,
      id: `${prefix}-d${idx}-${m.slot || mIdx}-${Date.now()}-${mIdx}`,
      calories: Math.max(80, Math.round(m.calories || 350)),
      protein: Math.max(2, Math.round(m.protein || 15)),
      carbs: Math.max(2, Math.round(m.carbs || 30)),
      fat: Math.max(1, Math.round(m.fat || 10)),
      prepTimeMinutes: Math.max(5, Math.round(m.prepTimeMinutes || 15)),
    })),
  }));
}

// 1. Generate full 7-day meal plan
app.post("/api/meals/generate-week", async (req: Request, res: Response) => {
  try {
    const { profile, focusNote } = req.body as {
      profile: UserProfile;
      focusNote?: string;
    };

    if (!profile) {
      res.status(400).json({ error: "User profile is required." });
      return;
    }

    const safeTargets = clampTargets(profile.targets, profile.gender);
    const systemInstruction = buildNutritionistSystemPrompt(profile);

    const slotsText =
      profile.mealsPerDay === 3
        ? "breakfast, lunch, dinner"
        : "breakfast, lunch, snack, dinner";

    const prompt = [
      `Create a complete 7-day personalized meal plan (Monday through Sunday, dayIndex 0 to 6) for ${profile.name}.`,
      `User Metrics & Goal:`,
      `- Age: ${profile.age}, Gender: ${profile.gender}, Height: ${profile.heightCm} cm, Weight: ${profile.weightKg} kg (Target: ${profile.targetWeightKg} kg)`,
      `- Goal: ${profile.goal.replace("_", " ")} | Activity: ${profile.activityLevel.replace("_", " ")}`,
      `- Daily Calorie Target: ${safeTargets.calories} kcal (Protein: ${safeTargets.protein}g, Carbs: ${safeTargets.carbs}g, Fat: ${safeTargets.fat}g)`,
      `- Include ${profile.mealsPerDay} meals per day (${slotsText}) whose daily totals closely match the target calories and macros.`,
      `- Keep variety across the 7 days, avoid repeating the exact same main dish back-to-back, and honor cuisine preferences (${profile.cuisinePreferences.join(", ")}) and cooking time <= ${profile.cookingTimeMinutes} min.`,
      focusNote ? `- Additional request: ${focusNote}` : "",
      `Provide 2 to 3 concise insights explaining how the plan fits their nutrition targets and schedule.`,
    ]
      .filter(Boolean)
      .join("\n");

    const result = await generateStructuredJson<{
      weekLabel: string;
      adaptationSummary: string;
      insights: Array<{
        title: string;
        description: string;
        category: "schedule" | "calories" | "preference" | "adherence";
      }>;
      days: Array<{
        dayIndex: number;
        dayName: string;
        meals: Array<Omit<Meal, "id">>;
      }>;
    }>(prompt, systemInstruction, WEEKLY_PLAN_RESPONSE_SCHEMA);

    const plan = {
      id: `plan-${Date.now()}`,
      weekLabel: result.weekLabel || "Personalized 7-Day Plan",
      createdAt: new Date().toISOString(),
      targets: safeTargets,
      adaptationSummary: result.adaptationSummary,
      insights: (result.insights || []).map((ins, i) => ({
        ...ins,
        id: `ins-${Date.now()}-${i}`,
      })),
      days: sanitizeMealsWithIds(result.days || [], "gen"),
    };

    res.json({ plan });
  } catch (err) {
    handleApiError(res, err);
  }
});

// 2. Per-meal adaptation action ("swap" | "too_heavy" | "didnt_like" | "not_enough_time")
app.post("/api/meals/adapt-meal", async (req: Request, res: Response) => {
  try {
    const { profile, currentMeal, dayName, reason } = req.body as {
      profile: UserProfile;
      currentMeal: Meal;
      dayName: string;
      reason: MealFeedbackReason;
    };

    if (!profile || !currentMeal || !reason) {
      res.status(400).json({ error: "Missing profile, meal, or adaptation reason." });
      return;
    }

    const reasonGuidance: Record<MealFeedbackReason, string> = {
      swap: "Provide a fresh, appetizing alternative meal with similar calories and macros using different primary ingredients.",
      too_heavy:
        "The user found this meal too heavy. Provide a noticeably lighter, easier-to-digest alternative (~15-25% fewer calories or lower fat, high fiber/lean protein) while staying satisfying.",
      didnt_like:
        "The user didn't like this dish. Provide a completely different flavor profile and cuisine style from their preferred cuisines.",
      not_enough_time:
        "The user didn't have enough cooking time. Provide a fast, minimal-prep alternative that takes 10 to 12 minutes max with minimal cleanup.",
    };

    const systemInstruction = buildNutritionistSystemPrompt(profile);
    const prompt = [
      `Replace the following ${currentMeal.slot} on ${dayName} for ${profile.name}:`,
      `Current meal: "${currentMeal.name}" (${currentMeal.calories} kcal, P:${currentMeal.protein}g C:${currentMeal.carbs}g F:${currentMeal.fat}g, Prep: ${currentMeal.prepTimeMinutes} min).`,
      `Feedback reason: ${reason}.`,
      `Instruction: ${reasonGuidance[reason]}`,
      `Keep slot as "${currentMeal.slot}". Strictly respect diet (${profile.dietType}), allergies (${profile.allergies.join(", ") || "none"}), and avoided foods (${profile.avoidFoods.join(", ") || "none"}).`,
    ].join("\n");

    const result = await generateStructuredJson<{
      meal: Omit<Meal, "id">;
      adaptationNote: string;
    }>(prompt, systemInstruction, ADAPT_MEAL_RESPONSE_SCHEMA);

    const adaptedMeal: Meal = {
      ...result.meal,
      id: `adapt-${currentMeal.slot}-${Date.now()}`,
      slot: currentMeal.slot,
      adaptedNote: result.adaptationNote,
    };

    res.json({ meal: adaptedMeal, adaptationNote: result.adaptationNote });
  } catch (err) {
    handleApiError(res, err);
  }
});

// 3. Adaptive weekly re-plan based on check-ins and feedback
app.post("/api/meals/replan-week", async (req: Request, res: Response) => {
  try {
    const { profile, checkIns, feedbackHistory, focusRequest } = req.body as {
      profile: UserProfile;
      checkIns: DailyCheckIn[];
      feedbackHistory: FeedbackEvent[];
      focusRequest?: string;
    };

    if (!profile) {
      res.status(400).json({ error: "User profile is required." });
      return;
    }

    const recentCheckIns = (checkIns || []).slice(-10);
    const recentFeedback = (feedbackHistory || []).slice(-15);

    // Summarize patterns for Gemini
    let skippedDinners = 0;
    let skippedBreakfasts = 0;
    let totalFollowed = 0;
    let totalMealsLogged = 0;
    let avgEnergy = 0;
    let avgHunger = 0;

    for (const c of recentCheckIns) {
      avgEnergy += c.energyLevel;
      avgHunger += c.hungerLevel;
      for (const [slot, status] of Object.entries(c.mealStatus)) {
        if (status === "followed" || status === "skipped") {
          totalMealsLogged++;
          if (status === "followed") totalFollowed++;
          if (status === "skipped" && slot.includes("dinner")) skippedDinners++;
          if (status === "skipped" && slot.includes("breakfast")) skippedBreakfasts++;
        }
      }
    }

    const n = recentCheckIns.length || 1;
    avgEnergy = Number((avgEnergy / n).toFixed(1));
    avgHunger = Number((avgHunger / n).toFixed(1));
    const adherencePct =
      totalMealsLogged > 0 ? Math.round((totalFollowed / totalMealsLogged) * 100) : 80;

    const firstWeight = recentCheckIns[0]?.weightKg ?? profile.weightKg;
    const latestWeight =
      recentCheckIns[recentCheckIns.length - 1]?.weightKg ?? profile.weightKg;
    const weightDelta = Number((latestWeight - firstWeight).toFixed(1));

    const minCal = getMinimumSafeCalories(profile.gender);
    const systemInstruction = buildNutritionistSystemPrompt(profile);

    const prompt = [
      `Perform an adaptive weekly re-plan for ${profile.name}.`,
      `Current Targets: ${profile.targets.calories} kcal (P: ${profile.targets.protein}g, C: ${profile.targets.carbs}g, F: ${profile.targets.fat}g).`,
      `Goal: ${profile.goal.replace("_", " ")} | Current weight: ${latestWeight} kg | Target weight: ${profile.targetWeightKg} kg.`,
      `Observed Check-in Telemetry (last ${recentCheckIns.length} days):`,
      `- Weight change: ${weightDelta >= 0 ? "+" : ""}${weightDelta} kg`,
      `- Meal adherence: ${adherencePct}% (${totalFollowed}/${totalMealsLogged} logged meals followed)`,
      `- Skipped dinners: ${skippedDinners} | Skipped breakfasts: ${skippedBreakfasts}`,
      `- Average energy level: ${avgEnergy}/5 | Average hunger level: ${avgHunger}/5`,
      `Recent Meal Feedback:`,
      recentFeedback.length > 0
        ? recentFeedback
            .map((f) => `- ${f.slot} "${f.mealName}": ${f.reason.replace("_", " ")}`)
            .join("\n")
        : "- None logged yet",
      focusRequest ? `User extra request: ${focusRequest}` : "",
      `Adaptation Instructions:`,
      `1. Adjust daily calorie/macro targets if weight trajectory is off target or hunger/energy indicates imbalance (NEVER go below ${minCal} kcal/day).`,
      `2. If dinners or breakfasts were skipped repeatedly, make those slots noticeably faster (10-15 min) and lighter/easier.`,
      `3. If hunger is >= 3.8, prioritize higher protein and fiber volume meals.`,
      `4. Return a clear 2-3 sentence explanation of what changed and why, 2-4 crisp Adaptation Insights cards (e.g. "You skipped dinners 3 times, so I made them lighter and faster"), and a complete 7-day adapted meal plan.`,
    ]
      .filter(Boolean)
      .join("\n");

    const result = await generateStructuredJson<{
      adjustedTargets: { calories: number; protein: number; carbs: number; fat: number };
      explanation: string;
      insights: Array<{
        title: string;
        description: string;
        category: "schedule" | "calories" | "preference" | "adherence";
      }>;
      days: Array<{
        dayIndex: number;
        dayName: string;
        meals: Array<Omit<Meal, "id">>;
      }>;
    }>(prompt, systemInstruction, REPLAN_RESPONSE_SCHEMA);

    const safeTargets = clampTargets(result.adjustedTargets, profile.gender);

    const plan = {
      id: `replan-${Date.now()}`,
      weekLabel: "Adapted Weekly Plan",
      createdAt: new Date().toISOString(),
      targets: safeTargets,
      adaptationSummary: result.explanation,
      insights: (result.insights || []).map((ins, i) => ({
        ...ins,
        id: `adapt-ins-${Date.now()}-${i}`,
      })),
      days: sanitizeMealsWithIds(result.days || [], "replan"),
    };

    res.json({ plan, adjustedTargets: safeTargets, explanation: result.explanation });
  } catch (err) {
    handleApiError(res, err);
  }
});

// 4. Ask Diet Mate AI Chat Assistant
app.post("/api/chat", async (req: Request, res: Response) => {
  try {
    const { profile, message, history, todaySummary } = req.body as {
      profile: UserProfile;
      message: string;
      history?: ChatMessage[];
      todaySummary?: string;
    };

    if (!profile || !message) {
      res.status(400).json({ error: "Profile and message are required." });
      return;
    }

    const systemInstruction = [
      buildNutritionistSystemPrompt(profile),
      `User Context: ${profile.name}, ${profile.age}y, Goal: ${profile.goal.replace("_", " ")}, Target: ${profile.targets.calories} kcal (${profile.targets.protein}g P / ${profile.targets.carbs}g C / ${profile.targets.fat}g F).`,
      todaySummary ? `Today's plan context: ${todaySummary}` : "",
      "Keep replies warm, concise, practical, and evidence-informed. If the user asks for a meal idea or travel swap, include a structured `suggestedMeal` object; otherwise set `suggestedMeal` to null.",
      "Always include a brief practical tip rather than long walls of text.",
    ]
      .filter(Boolean)
      .join("\n");

    const recentHistory = (history || [])
      .slice(-6)
      .map((m) => `${m.role === "user" ? "User" : "Diet Mate"}: ${m.content}`)
      .join("\n");

    const prompt = [
      recentHistory ? `Recent conversation:\n${recentHistory}\n` : "",
      `User message: ${message}`,
    ].join("\n");

    const result = await generateStructuredJson<{
      reply: string;
      suggestedMeal?: ChatMessage["suggestedMeal"];
    }>(prompt, systemInstruction, CHAT_RESPONSE_SCHEMA);

    res.json({
      reply: result.reply,
      suggestedMeal: result.suggestedMeal ?? null,
    });
  } catch (err) {
    handleApiError(res, err);
  }
});

async function startServer() {
  const port = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === "production";

  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get("/{*path}", (_req: Request, res: Response) => {
        res.sendFile(path.join(distPath, "index.html"));
      });
    }
  }

  app.listen(port, "0.0.0.0", () => {
    console.log(`Diet Mate server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
