import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  LayoutDashboard,
  MessageSquare,
  Moon,
  ShoppingCart,
  SlidersHorizontal,
  Sun,
  TrendingUp,
} from "lucide-react";
import { ChatView } from "./components/ChatView";
import { DashboardView } from "./components/DashboardView";
import { GroceryView } from "./components/GroceryView";
import { MealPlanView } from "./components/MealPlanView";
import { ProfileOnboardingModal } from "./components/ProfileOnboardingModal";
import { ProgressView } from "./components/ProgressView";
import {
  adaptMealApi,
  generateWeeklyPlanApi,
  replanWeekApi,
  sendChatMessageApi,
} from "./services/api";
import type {
  AppTab,
  ChatMessage,
  DailyCheckIn,
  FeedbackEvent,
  Meal,
  MealFeedbackReason,
  UserProfile,
  WeeklyPlan,
} from "./types";
import { getTodayDayIndex, getTodayIsoDate } from "./utils/nutrition";
import {
  loadInitialState,
  resetToDemoData,
  saveChatMessages,
  saveCheckIns,
  saveFeedbackEvents,
  saveGroceryChecked,
  savePlan,
  saveProfile,
  saveTheme,
} from "./utils/storage";

const NAV_ITEMS: Array<{
  id: AppTab;
  label: string;
  icon: React.FC<{ className?: string }>;
}> = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "plan", label: "Plan", icon: CalendarDays },
  { id: "grocery", label: "Grocery", icon: ShoppingCart },
  { id: "progress", label: "Progress", icon: TrendingUp },
  { id: "chat", label: "Chat", icon: MessageSquare },
];

export default function App() {
  const initial = useMemo(() => loadInitialState(), []);

  const [activeTab, setActiveTab] = useState<AppTab>("dashboard");
  const [theme, setTheme] = useState<"light" | "dark">(initial.theme);
  const [profile, setProfile] = useState<UserProfile>(initial.profile);
  const [plan, setPlan] = useState<WeeklyPlan>(initial.plan);
  const [checkIns, setCheckIns] = useState<DailyCheckIn[]>(initial.checkIns);
  const [feedbackEvents, setFeedbackEvents] = useState<FeedbackEvent[]>(
    initial.feedbackEvents
  );
  const [groceryChecked, setGroceryChecked] = useState<Record<string, boolean>>(
    initial.groceryChecked
  );
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(
    initial.chatMessages
  );

  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [isGeneratingPlan, setIsGeneratingPlan] = useState(false);
  const [isReplanning, setIsReplanning] = useState(false);
  const [adaptingMealId, setAdaptingMealId] = useState<string | null>(null);
  const [isSendingChat, setIsSendingChat] = useState(false);

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [chatError, setChatError] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const retryPlanActionRef = useRef<(() => Promise<void>) | null>(null);
  const retryChatActionRef = useRef<(() => Promise<void>) | null>(null);

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    saveTheme(theme);
  }, [theme]);

  // Persist core data in localStorage
  useEffect(() => saveProfile(profile), [profile]);
  useEffect(() => savePlan(plan), [plan]);
  useEffect(() => saveCheckIns(checkIns), [checkIns]);
  useEffect(() => saveFeedbackEvents(feedbackEvents), [feedbackEvents]);
  useEffect(() => saveGroceryChecked(groceryChecked), [groceryChecked]);
  useEffect(() => saveChatMessages(chatMessages), [chatMessages]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3500);
  };

  const todayIso = getTodayIsoDate();
  const todayCheckIn: DailyCheckIn = useMemo(() => {
    const found = checkIns.find((c) => c.date === todayIso);
    if (found) return found;
    return {
      date: todayIso,
      weightKg: checkIns[checkIns.length - 1]?.weightKg ?? profile.weightKg,
      energyLevel: 3,
      hungerLevel: 3,
      waterGlasses: 0,
      mealStatus: {
        breakfast: "pending",
        lunch: "pending",
        snack: "pending",
        dinner: "pending",
      },
    };
  }, [checkIns, todayIso, profile.weightKg]);

  const upsertTodayCheckIn = (updated: DailyCheckIn) => {
    setCheckIns((prev) => {
      const idx = prev.findIndex((c) => c.date === updated.date);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = updated;
        return next;
      }
      return [...prev, updated];
    });
    if (updated.weightKg !== profile.weightKg) {
      setProfile((p) => ({ ...p, weightKg: updated.weightKg }));
    }
  };

  const handleUpdateWater = (delta: number) => {
    const nextVal = Math.max(0, Math.min(16, todayCheckIn.waterGlasses + delta));
    upsertTodayCheckIn({
      ...todayCheckIn,
      waterGlasses: nextVal,
    });
  };

  const handleToggleTodayMealStatus = (
    slot: Meal["slot"],
    status: "followed" | "skipped"
  ) => {
    const current = todayCheckIn.mealStatus[slot];
    const nextStatus = current === status ? "pending" : status;
    upsertTodayCheckIn({
      ...todayCheckIn,
      mealStatus: {
        ...todayCheckIn.mealStatus,
        [slot]: nextStatus,
      },
    });
  };

  const handleGenerateFreshPlan = async (
    targetProfile: UserProfile = profile,
    focusNote?: string
  ) => {
    const run = async () => {
      setErrorMessage(null);
      setIsGeneratingPlan(true);
      try {
        const newPlan = await generateWeeklyPlanApi(targetProfile, focusNote);
        setPlan(newPlan);
        setGroceryChecked({});
        setActiveTab("plan");
        showToast("Generated a fresh 7-day personalized plan.");
      } catch (err: unknown) {
        const msg =
          err instanceof Error ? err.message : "Failed to generate weekly plan.";
        setErrorMessage(msg);
      } finally {
        setIsGeneratingPlan(false);
      }
    };
    retryPlanActionRef.current = run;
    await run();
  };

  const handleTriggerReplan = async (focusRequest?: string) => {
    const run = async () => {
      setErrorMessage(null);
      setIsReplanning(true);
      try {
        const result = await replanWeekApi({
          profile,
          checkIns,
          feedbackHistory: feedbackEvents,
          focusRequest,
        });
        setPlan(result.plan);
        setProfile((p) => ({ ...p, targets: result.adjustedTargets }));
        setGroceryChecked({});
        showToast("Adapted your weekly plan and targets based on check-ins.");
      } catch (err: unknown) {
        const msg =
          err instanceof Error ? err.message : "Failed to adapt weekly plan.";
        setErrorMessage(msg);
      } finally {
        setIsReplanning(false);
      }
    };
    retryPlanActionRef.current = run;
    await run();
  };

  const handleAdaptMeal = async (
    dayIndex: number,
    meal: Meal,
    reason: MealFeedbackReason
  ) => {
    const run = async () => {
      setErrorMessage(null);
      setAdaptingMealId(meal.id);
      const dayObj = plan.days.find((d) => d.dayIndex === dayIndex);
      try {
        const { meal: newMeal, adaptationNote } = await adaptMealApi({
          profile,
          currentMeal: meal,
          dayName: dayObj?.dayName || "Today",
          reason,
        });

        setPlan((prev) => ({
          ...prev,
          days: prev.days.map((d) =>
            d.dayIndex === dayIndex
              ? {
                  ...d,
                  meals: d.meals.map((m) => (m.id === meal.id ? newMeal : m)),
                }
              : d
          ),
        }));

        const fbEvent: FeedbackEvent = {
          id: `fb-${Date.now()}`,
          date: todayIso,
          dayIndex,
          slot: meal.slot,
          mealName: meal.name,
          reason,
        };
        setFeedbackEvents((prev) => [...prev, fbEvent]);
        showToast(adaptationNote || `Updated ${meal.slot}: ${newMeal.name}`);
      } catch (err: unknown) {
        const msg =
          err instanceof Error ? err.message : "Failed to adapt meal.";
        setErrorMessage(msg);
      } finally {
        setAdaptingMealId(null);
      }
    };
    retryPlanActionRef.current = run;
    await run();
  };

  const handleSendChat = async (text: string) => {
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: text,
      timestamp: new Date().toISOString(),
    };
    const nextHistory = [...chatMessages, userMsg];
    setChatMessages(nextHistory);

    const todayIdx = getTodayDayIndex();
    const todayMeals = plan.days[todayIdx]?.meals || [];
    const todaySummary = todayMeals
      .map((m) => `${m.slot}: ${m.name} (${m.calories} kcal)`)
      .join("; ");

    const run = async () => {
      setChatError(null);
      setIsSendingChat(true);
      try {
        const res = await sendChatMessageApi({
          profile,
          message: text,
          history: nextHistory,
          todaySummary,
        });
        const assistantMsg: ChatMessage = {
          id: `a-${Date.now()}`,
          role: "assistant",
          content: res.reply,
          timestamp: new Date().toISOString(),
          suggestedMeal: res.suggestedMeal ?? null,
        };
        setChatMessages((prev) => [...prev, assistantMsg]);
      } catch (err: unknown) {
        const msg =
          err instanceof Error ? err.message : "Failed to get response.";
        setChatError(msg);
      } finally {
        setIsSendingChat(false);
      }
    };

    retryChatActionRef.current = run;
    await run();
  };

  const handleSaveProfile = (
    updated: UserProfile,
    generatePlanAfterSave: boolean
  ) => {
    setProfile(updated);
    if (generatePlanAfterSave) {
      handleGenerateFreshPlan(updated);
    } else {
      showToast("Profile and calorie/macro targets updated.");
    }
  };

  const handleResetDemo = () => {
    const restored = resetToDemoData();
    setProfile(restored.profile);
    setPlan(restored.plan);
    setCheckIns(restored.checkIns);
    setFeedbackEvents(restored.feedbackEvents);
    setGroceryChecked(restored.groceryChecked);
    setChatMessages(restored.chatMessages);
    setErrorMessage(null);
    setChatError(null);
    showToast("Demo data restored.");
  };

  return (
    <div className="min-h-screen flex flex-col bg-stone-50 dark:bg-zinc-950 text-stone-900 dark:text-zinc-100 transition-colors">
      {/* Top Navigation Bar (Strict 3-Zone Contract) */}
      <header className="sticky top-0 z-30 h-14 md:h-16 border-b border-stone-200 dark:border-zinc-800 bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab("dashboard")}
            className="text-lg font-bold tracking-tight text-stone-900 dark:text-zinc-100 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Diet Mate
          </button>

          {/* Zone 2: Desktop Navigation Links */}
          <nav
            className="hidden md:flex items-center gap-6"
            aria-label="Primary navigation"
          >
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`py-2 text-sm font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                    active
                      ? "border-emerald-600 text-emerald-700 dark:border-emerald-400 dark:text-emerald-400"
                      : "border-transparent text-stone-600 dark:text-zinc-400 hover:text-stone-900 dark:hover:text-zinc-100"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Theme Switch & Profile CTA */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() =>
                setTheme((prev) => (prev === "light" ? "dark" : "light"))
              }
              aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
              className="min-h-[40px] min-w-[40px] rounded-xl border border-stone-200 dark:border-zinc-700 flex items-center justify-center text-stone-700 dark:text-zinc-300 hover:bg-stone-100 dark:hover:bg-zinc-800 cursor-pointer"
            >
              {theme === "light" ? (
                <Moon className="w-4 h-4" />
              ) : (
                <Sun className="w-4 h-4" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setProfileModalOpen(true)}
              className="min-h-[40px] px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs sm:text-sm font-medium hover:bg-emerald-700 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Profile</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 pb-24 md:pb-10">
        {activeTab === "dashboard" && (
          <DashboardView
            profile={profile}
            plan={plan}
            checkIns={checkIns}
            todayCheckIn={todayCheckIn}
            adaptingMealId={adaptingMealId}
            isReplanning={isReplanning}
            onUpdateWater={handleUpdateWater}
            onToggleMealStatus={handleToggleTodayMealStatus}
            onAdaptMeal={handleAdaptMeal}
            onTriggerReplan={() => handleTriggerReplan()}
            onNavigate={setActiveTab}
          />
        )}

        {activeTab === "plan" && (
          <MealPlanView
            profile={profile}
            plan={plan}
            todayCheckIn={todayCheckIn}
            isGeneratingPlan={isGeneratingPlan}
            isReplanning={isReplanning}
            adaptingMealId={adaptingMealId}
            errorMessage={errorMessage}
            onRetryLastAction={() => {
              retryPlanActionRef.current?.();
            }}
            onGenerateFreshPlan={(note) =>
              handleGenerateFreshPlan(profile, note)
            }
            onTriggerReplan={(req) => handleTriggerReplan(req)}
            onAdaptMeal={handleAdaptMeal}
            onToggleTodayMealStatus={handleToggleTodayMealStatus}
          />
        )}

        {activeTab === "grocery" && (
          <GroceryView
            plan={plan}
            checkedMap={groceryChecked}
            onToggleItem={(key) =>
              setGroceryChecked((prev) => ({ ...prev, [key]: !prev[key] }))
            }
            onClearChecked={() => setGroceryChecked({})}
          />
        )}

        {activeTab === "progress" && (
          <ProgressView
            profile={profile}
            plan={plan}
            checkIns={checkIns}
            todayCheckIn={todayCheckIn}
            feedbackEvents={feedbackEvents}
            isReplanning={isReplanning}
            errorMessage={errorMessage}
            onSaveCheckIn={upsertTodayCheckIn}
            onTriggerReplan={() => handleTriggerReplan()}
            onRetryLastAction={() => {
              retryPlanActionRef.current?.();
            }}
          />
        )}

        {activeTab === "chat" && (
          <ChatView
            profile={profile}
            messages={chatMessages}
            isSending={isSendingChat}
            errorMessage={chatError}
            onSendMessage={handleSendChat}
            onRetryLast={() => {
              retryChatActionRef.current?.();
            }}
          />
        )}
      </main>

      {/* Safety Disclaimer Footer */}
      <footer className="hidden md:block border-t border-stone-200 dark:border-zinc-800 py-4 px-6 text-center text-xs text-stone-500 dark:text-zinc-400">
        Diet Mate provides general guidance and is not a substitute for professional medical advice.
      </footer>
      <div className="md:hidden px-4 pb-20 text-center text-[11px] text-stone-500 dark:text-zinc-400">
        Diet Mate provides general guidance and is not a substitute for professional medical advice.
      </div>

      {/* Mobile Fixed Bottom Navigation */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-16 border-t border-stone-200 dark:border-zinc-800 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md grid grid-cols-5 items-center"
        aria-label="Mobile navigation"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`h-full min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors cursor-pointer ${
                active
                  ? "text-emerald-700 dark:text-emerald-400"
                  : "text-stone-500 dark:text-zinc-400"
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-20 md:bottom-6 right-4 sm:right-6 z-50 rounded-2xl bg-stone-900 dark:bg-zinc-100 text-white dark:text-zinc-900 px-4 py-3 text-xs sm:text-sm font-medium shadow-lg inline-flex items-center gap-2 max-w-sm"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400 dark:text-emerald-600 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Onboarding & Profile Editor Modal */}
      <ProfileOnboardingModal
        key={`${profile.name}-${profileModalOpen}`}
        profile={profile}
        isOpen={profileModalOpen}
        isGenerating={isGeneratingPlan}
        onClose={() => setProfileModalOpen(false)}
        onSaveProfile={handleSaveProfile}
        onResetDemo={handleResetDemo}
      />
    </div>
  );
}
