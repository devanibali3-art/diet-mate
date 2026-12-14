import {
  DEMO_CHAT_MESSAGES,
  DEMO_CHECKINS,
  DEMO_FEEDBACK_EVENTS,
  DEMO_PROFILE,
  DEMO_WEEKLY_PLAN,
} from "../data/demoData";
import type {
  ChatMessage,
  DailyCheckIn,
  FeedbackEvent,
  UserProfile,
  WeeklyPlan,
} from "../types";

const KEYS = {
  PROFILE: "diet_mate_profile_v1",
  PLAN: "diet_mate_plan_v1",
  CHECKINS: "diet_mate_checkins_v1",
  FEEDBACK: "diet_mate_feedback_v1",
  GROCERY_CHECKED: "diet_mate_grocery_checked_v1",
  CHAT: "diet_mate_chat_v1",
  THEME: "diet_mate_theme_v1",
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadInitialState() {
  const loadedProfile = readStorage<UserProfile>(KEYS.PROFILE, DEMO_PROFILE);
  const profile =
    loadedProfile.name === "Aarohi"
      ? { ...loadedProfile, name: "Devani" }
      : loadedProfile;

  const loadedChat = readStorage<ChatMessage[]>(KEYS.CHAT, DEMO_CHAT_MESSAGES);
  const chatMessages = loadedChat.map((m) =>
    m.id === "chat-1" && m.content.includes("Hi Aarohi!")
      ? { ...m, content: m.content.replace("Hi Aarohi!", "Hi Devani!") }
      : m
  );

  return {
    profile,
    plan: readStorage<WeeklyPlan>(KEYS.PLAN, DEMO_WEEKLY_PLAN),
    checkIns: readStorage<DailyCheckIn[]>(KEYS.CHECKINS, DEMO_CHECKINS),
    feedbackEvents: readStorage<FeedbackEvent[]>(
      KEYS.FEEDBACK,
      DEMO_FEEDBACK_EVENTS
    ),
    groceryChecked: readStorage<Record<string, boolean>>(
      KEYS.GROCERY_CHECKED,
      {}
    ),
    chatMessages,
    theme: readStorage<"light" | "dark">(KEYS.THEME, "light"),
  };
}

export const saveProfile = (p: UserProfile) => writeStorage(KEYS.PROFILE, p);
export const savePlan = (plan: WeeklyPlan) => writeStorage(KEYS.PLAN, plan);
export const saveCheckIns = (c: DailyCheckIn[]) =>
  writeStorage(KEYS.CHECKINS, c);
export const saveFeedbackEvents = (f: FeedbackEvent[]) =>
  writeStorage(KEYS.FEEDBACK, f);
export const saveGroceryChecked = (g: Record<string, boolean>) =>
  writeStorage(KEYS.GROCERY_CHECKED, g);
export const saveChatMessages = (m: ChatMessage[]) =>
  writeStorage(KEYS.CHAT, m);
export const saveTheme = (t: "light" | "dark") => writeStorage(KEYS.THEME, t);

export function resetToDemoData() {
  saveProfile(DEMO_PROFILE);
  savePlan(DEMO_WEEKLY_PLAN);
  saveCheckIns(DEMO_CHECKINS);
  saveFeedbackEvents(DEMO_FEEDBACK_EVENTS);
  saveGroceryChecked({});
  saveChatMessages(DEMO_CHAT_MESSAGES);
  return {
    profile: DEMO_PROFILE,
    plan: DEMO_WEEKLY_PLAN,
    checkIns: DEMO_CHECKINS,
    feedbackEvents: DEMO_FEEDBACK_EVENTS,
    groceryChecked: {},
    chatMessages: DEMO_CHAT_MESSAGES,
  };
}
