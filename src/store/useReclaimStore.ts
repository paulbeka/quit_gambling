import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import {
  activities,
  amountRanges,
  blockingSteps as seededBlockingSteps,
  moneyDestinations,
  personalReasons,
  riskWindows,
} from "@/data/seed";
import { getWeekStartIso } from "@/lib/dates";
import { OnboardingFormValues, WeeklySwapFormValues } from "@/lib/schemas";
import {
  AccountabilityContact,
  BlockingStatus,
  BlockingStep,
  BlockingStepKind,
  DailyCheckIn,
  DailyCheckInStatus,
  FutureCalculatorInput,
  InvestmentReadinessCheck,
  MoneyDestinationKind,
  MoneyPlan,
  MoneyRedirectionStatus,
  MoneyLessonProgress,
  NotificationPreferences,
  UserProfile,
  WeeklySwap,
  WeeklySwapOutcome,
} from "@/types/domain";

type BlockingStatusMap = Partial<Record<BlockingStepKind, BlockingStatus>>;

type ReclaimState = {
  hasHydrated: boolean;
  profile: UserProfile;
  weeklySwaps: WeeklySwap[];
  blockingSteps: BlockingStep[];
  dailyCheckIns: DailyCheckIn[];
  moneyLessonProgress: MoneyLessonProgress[];
  investmentReadiness: InvestmentReadinessCheck;
  futureCalculatorInput: FutureCalculatorInput;
  setHasHydrated: (value: boolean) => void;
  completeOnboarding: (values: OnboardingFormValues, blockingStatuses: BlockingStatusMap) => WeeklySwap;
  saveWeeklySwap: (values: WeeklySwapFormValues) => WeeklySwap;
  updateSwapOutcome: (swapId: string, outcome: WeeklySwapOutcome) => void;
  confirmMoneyRedirection: (
    swapId: string,
    status: MoneyRedirectionStatus,
    destinationId?: MoneyDestinationKind,
    confirmedAmount?: number,
    note?: string
  ) => void;
  updateBlockingStep: (id: BlockingStepKind, status: BlockingStatus) => void;
  setPreferredBank: (bank: string) => void;
  setDailyAnchors: (anchorIds: string[]) => void;
  setActivityPreferences: (categories: UserProfile["activityPreferences"]) => void;
  setMoneyDestinations: (destinations: MoneyDestinationKind[]) => void;
  setAccountabilityContact: (contact?: AccountabilityContact) => void;
  setNotificationPreferences: (preferences: Partial<NotificationPreferences>) => void;
  addDailyCheckIn: (
    promptId: string,
    prompt: string,
    status: DailyCheckInStatus,
    note?: string
  ) => void;
  setInvestmentReadiness: (values: Partial<Omit<InvestmentReadinessCheck, "updatedAt">>) => void;
  setFutureCalculatorInput: (input: FutureCalculatorInput) => void;
  completeLesson: (lessonId: string) => void;
  addPersonalReason: (reason: string) => void;
  deleteAllData: () => void;
};

const nowIso = () => new Date().toISOString();

const createId = (prefix: string) =>
  `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const defaultNotificationPreferences: NotificationPreferences = {
  enabled: false,
  paused: false,
  hour: 18,
  minute: 30,
  scheduledIds: [],
};

function defaultProfile(): UserProfile {
  return {
    id: createId("profile"),
    onboardingCompleted: false,
    createdAt: nowIso(),
    dailyAnchors: [],
    activityPreferences: ["move", "meet", "build"],
    moneyDestinations: ["life_first", "buffer", "something_real"],
    notificationPreferences: defaultNotificationPreferences,
    personalReasons: personalReasons.slice(0, 3),
  };
}

const defaultInvestmentReadiness: InvestmentReadinessCheck = {
  basicsCovered: null,
  highCostDebtHandled: null,
  emergencyCashAvailable: null,
  canLeaveForFiveYears: null,
  longTermNotLossChasing: null,
  updatedAt: nowIso(),
};

function cloneSeededBlockingSteps() {
  return seededBlockingSteps.map((step) => ({ ...step, guidance: [...step.guidance] }));
}

function buildMoneyPlan(rangeId: string, destinationIds: string[]): MoneyPlan {
  const range = amountRanges.find((item) => item.id === rangeId) ?? amountRanges[0];
  const amount = range.amount;
  const selectedDestinations = destinationIds.slice(0, 2) as MoneyDestinationKind[];
  const splitAmount =
    amount !== undefined && selectedDestinations.length > 0
      ? Math.round((amount / selectedDestinations.length) * 100) / 100
      : undefined;

  return {
    id: createId("money-plan"),
    rangeLabel: range.label,
    plannedAmount: amount,
    destinations: selectedDestinations.map((destinationId) => ({
      destinationId,
      plannedAmount: splitAmount,
    })),
  };
}

function buildSwap(values: OnboardingFormValues | WeeklySwapFormValues): WeeklySwap {
  const sourceRiskWindow = riskWindows.find((item) => item.id === values.riskWindowId) ?? riskWindows[0];
  const sourceActivity = activities.find((item) => item.id === values.activityId) ?? activities[0];
  const activityName =
    values.activityId === "custom"
      ? values.customActivityName?.trim() || "Personal plan"
      : sourceActivity.name;
  const riskLabel =
    values.riskWindowId === "custom" && "customRiskLabel" in values
      ? values.customRiskLabel?.trim() || sourceRiskWindow.label
      : sourceRiskWindow.label;

  return {
    id: createId("swap"),
    weekStartsOn: getWeekStartIso(),
    riskWindow: {
      ...sourceRiskWindow,
      label: riskLabel,
    },
    activity: {
      ...sourceActivity,
      id: values.activityId === "custom" ? createId("activity") : sourceActivity.id,
      name: activityName,
      approximateTime: values.approximateTime,
      locationOrPerson: values.locationOrPerson?.trim() || undefined,
      isCustom: values.activityId === "custom",
    },
    moneyPlan: buildMoneyPlan(values.amountRangeId, values.destinationIds),
    outcome: "planned",
    personalReason: values.personalReason?.trim() || undefined,
    createdAt: nowIso(),
    updatedAt: nowIso(),
  };
}

function getCurrentSwap(swaps: WeeklySwap[]) {
  return swaps.find((swap) => swap.weekStartsOn === getWeekStartIso()) ?? swaps[0];
}

export function getMoneyDestinationTitle(id: MoneyDestinationKind) {
  return moneyDestinations.find((destination) => destination.id === id)?.title ?? "Money destination";
}

export const useReclaimStore = create<ReclaimState>()(
  persist(
    (set, get) => ({
      hasHydrated: false,
      profile: defaultProfile(),
      weeklySwaps: [],
      blockingSteps: cloneSeededBlockingSteps(),
      dailyCheckIns: [],
      moneyLessonProgress: [],
      investmentReadiness: defaultInvestmentReadiness,
      futureCalculatorInput: { weeklyAmount: 25, isCustom: false },
      setHasHydrated: (value) => set({ hasHydrated: value }),
      completeOnboarding: (values, blockingStatuses) => {
        const swap = buildSwap(values);
        const existingReasons = get().profile.personalReasons;
        const customReason = values.personalReason?.trim();

        set((state) => ({
          profile: {
            ...state.profile,
            onboardingCompleted: true,
            dailyAnchors: values.anchorIds,
            moneyDestinations: values.destinationIds as MoneyDestinationKind[],
            personalReasons:
              customReason && !existingReasons.includes(customReason)
                ? [customReason, ...existingReasons]
                : existingReasons,
          },
          weeklySwaps: [swap, ...state.weeklySwaps],
          blockingSteps: state.blockingSteps.map((step) => ({
            ...step,
            status: blockingStatuses[step.id] ?? step.status,
          })),
        }));

        return swap;
      },
      saveWeeklySwap: (values) => {
        const swap = buildSwap(values);
        set((state) => {
          const withoutThisWeek = state.weeklySwaps.filter(
            (item) => item.weekStartsOn !== swap.weekStartsOn
          );

          return {
            weeklySwaps: [swap, ...withoutThisWeek],
          };
        });
        return swap;
      },
      updateSwapOutcome: (swapId, outcome) =>
        set((state) => ({
          weeklySwaps: state.weeklySwaps.map((swap) =>
            swap.id === swapId ? { ...swap, outcome, updatedAt: nowIso() } : swap
          ),
        })),
      confirmMoneyRedirection: (swapId, status, destinationId, confirmedAmount, note) =>
        set((state) => ({
          weeklySwaps: state.weeklySwaps.map((swap) =>
            swap.id === swapId
              ? {
                  ...swap,
                  moneyRedirection: {
                    id: createId("redirection"),
                    weeklySwapId: swapId,
                    status,
                    confirmedAmount,
                    destinationId,
                    note: note?.trim() || undefined,
                    createdAt: nowIso(),
                  },
                  updatedAt: nowIso(),
                }
              : swap
          ),
        })),
      updateBlockingStep: (id, status) =>
        set((state) => ({
          blockingSteps: state.blockingSteps.map((step) =>
            step.id === id ? { ...step, status } : step
          ),
        })),
      setPreferredBank: (bank) =>
        set((state) => ({
          profile: { ...state.profile, preferredBank: bank },
        })),
      setDailyAnchors: (anchorIds) =>
        set((state) => ({
          profile: { ...state.profile, dailyAnchors: anchorIds.slice(0, 3) },
        })),
      setActivityPreferences: (categories) =>
        set((state) => ({
          profile: { ...state.profile, activityPreferences: categories },
        })),
      setMoneyDestinations: (destinations) =>
        set((state) => ({
          profile: { ...state.profile, moneyDestinations: destinations },
        })),
      setAccountabilityContact: (contact) =>
        set((state) => ({
          profile: { ...state.profile, accountabilityContact: contact },
        })),
      setNotificationPreferences: (preferences) =>
        set((state) => ({
          profile: {
            ...state.profile,
            notificationPreferences: {
              ...state.profile.notificationPreferences,
              ...preferences,
            },
          },
        })),
      addDailyCheckIn: (promptId, prompt, status, note) =>
        set((state) => ({
          dailyCheckIns: [
            {
              id: createId("check-in"),
              promptId,
              prompt,
              status,
              note: note?.trim() || undefined,
              createdAt: nowIso(),
            },
            ...state.dailyCheckIns,
          ],
        })),
      setInvestmentReadiness: (values) =>
        set((state) => ({
          investmentReadiness: {
            ...state.investmentReadiness,
            ...values,
            updatedAt: nowIso(),
          },
        })),
      setFutureCalculatorInput: (input) => set({ futureCalculatorInput: input }),
      completeLesson: (lessonId) =>
        set((state) => {
          const existing = state.moneyLessonProgress.find((item) => item.lessonId === lessonId);
          if (existing) {
            return {
              moneyLessonProgress: state.moneyLessonProgress.map((item) =>
                item.lessonId === lessonId
                  ? { ...item, completed: true, completedAt: nowIso() }
                  : item
              ),
            };
          }

          return {
            moneyLessonProgress: [
              ...state.moneyLessonProgress,
              { lessonId, completed: true, completedAt: nowIso() },
            ],
          };
        }),
      addPersonalReason: (reason) =>
        set((state) => {
          const trimmed = reason.trim();
          if (!trimmed || state.profile.personalReasons.includes(trimmed)) {
            return state;
          }

          return {
            profile: {
              ...state.profile,
              personalReasons: [trimmed, ...state.profile.personalReasons],
            },
          };
        }),
      deleteAllData: () =>
        set({
          profile: defaultProfile(),
          weeklySwaps: [],
          blockingSteps: cloneSeededBlockingSteps(),
          dailyCheckIns: [],
          moneyLessonProgress: [],
          investmentReadiness: { ...defaultInvestmentReadiness, updatedAt: nowIso() },
          futureCalculatorInput: { weeklyAmount: 25, isCustom: false },
        }),
    }),
    {
      name: "reclaim-local-state",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        profile: state.profile,
        weeklySwaps: state.weeklySwaps,
        blockingSteps: state.blockingSteps,
        dailyCheckIns: state.dailyCheckIns,
        moneyLessonProgress: state.moneyLessonProgress,
        investmentReadiness: state.investmentReadiness,
        futureCalculatorInput: state.futureCalculatorInput,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);

export const selectCurrentSwap = (state: ReclaimState) => getCurrentSwap(state.weeklySwaps);
