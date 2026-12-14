import type {
  ChatMessage,
  DailyCheckIn,
  FeedbackEvent,
  MacroTargets,
  Meal,
  MealFeedbackReason,
  UserProfile,
  WeeklyPlan,
} from "../types";

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || `Request failed with status ${res.status}`);
  }
  return data as T;
}

export async function generateWeeklyPlanApi(
  profile: UserProfile,
  focusNote?: string
): Promise<WeeklyPlan> {
  const data = await postJson<{ plan: WeeklyPlan }>("/api/meals/generate-week", {
    profile,
    focusNote,
  });
  return data.plan;
}

export async function adaptMealApi(params: {
  profile: UserProfile;
  currentMeal: Meal;
  dayName: string;
  reason: MealFeedbackReason;
}): Promise<{ meal: Meal; adaptationNote: string }> {
  return postJson<{ meal: Meal; adaptationNote: string }>(
    "/api/meals/adapt-meal",
    params
  );
}

export async function replanWeekApi(params: {
  profile: UserProfile;
  checkIns: DailyCheckIn[];
  feedbackHistory: FeedbackEvent[];
  focusRequest?: string;
}): Promise<{
  plan: WeeklyPlan;
  adjustedTargets: MacroTargets;
  explanation: string;
}> {
  return postJson<{
    plan: WeeklyPlan;
    adjustedTargets: MacroTargets;
    explanation: string;
  }>("/api/meals/replan-week", params);
}

export async function sendChatMessageApi(params: {
  profile: UserProfile;
  message: string;
  history: ChatMessage[];
  todaySummary: string;
}): Promise<{
  reply: string;
  suggestedMeal?: ChatMessage["suggestedMeal"];
}> {
  return postJson<{
    reply: string;
    suggestedMeal?: ChatMessage["suggestedMeal"];
  }>("/api/chat", params);
}
