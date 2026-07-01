export type Weekday =
  | "Sunday"
  | "Monday"
  | "Tuesday"
  | "Wednesday"
  | "Thursday"
  | "Friday"
  | "Saturday";

export type TriggerType =
  | "sport"
  | "payday"
  | "night"
  | "work"
  | "alone"
  | "stress"
  | "custom";

export type ActivityCategory = "move" | "meet" | "build";

export type MoneyDestinationKind =
  | "life_first"
  | "buffer"
  | "something_real"
  | "future_money"
  | "debt_support";

export type BlockingStepKind = "gamstop" | "bank_block" | "app_block";

export type BlockingStatus = "done" | "not_yet";

export type WeeklySwapOutcome =
  | "planned"
  | "completed"
  | "partly_completed"
  | "did_not_go_to_plan";

export type DailyCheckInStatus = "done" | "planned" | "skipped";

export type MoneyRedirectionStatus =
  | "yes_redirected"
  | "not_yet"
  | "used_differently"
  | "skipped";

export interface UserProfile {
  id: string;
  displayName?: string;
  onboardingCompleted: boolean;
  createdAt: string;
  preferredBank?: string;
  dailyAnchors: string[];
  activityPreferences: ActivityCategory[];
  moneyDestinations: MoneyDestinationKind[];
  accountabilityContact?: AccountabilityContact;
  notificationPreferences: NotificationPreferences;
  personalReasons: string[];
}

export interface NotificationPreferences {
  enabled: boolean;
  paused: boolean;
  hour: number;
  minute: number;
  scheduledIds: string[];
}

export interface RiskWindow {
  id: string;
  label: string;
  day: Weekday;
  startTime: string;
  endTime: string;
  triggerType?: TriggerType;
}

export interface Activity {
  id: string;
  name: string;
  category: ActivityCategory;
  approximateTime?: string;
  locationOrPerson?: string;
  isCustom?: boolean;
}

export interface MoneyDestination {
  id: MoneyDestinationKind;
  title: string;
  description: string;
}

export interface MoneyPlan {
  id: string;
  rangeLabel: string;
  plannedAmount?: number;
  destinations: Array<{
    destinationId: MoneyDestinationKind;
    plannedAmount?: number;
    note?: string;
  }>;
}

export interface MoneyRedirection {
  id: string;
  weeklySwapId: string;
  status: MoneyRedirectionStatus;
  confirmedAmount?: number;
  destinationId?: MoneyDestinationKind;
  note?: string;
  createdAt: string;
}

export interface WeeklySwap {
  id: string;
  weekStartsOn: string;
  riskWindow: RiskWindow;
  activity: Activity;
  moneyPlan: MoneyPlan;
  outcome: WeeklySwapOutcome;
  moneyRedirection?: MoneyRedirection;
  personalReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BlockingStep {
  id: BlockingStepKind;
  title: string;
  explanation: string;
  helpsWith: string;
  limitations: string;
  estimatedSetupTime: string;
  guidance: string[];
  externalLinkLabel: string;
  status: BlockingStatus;
}

export interface DailyAnchor {
  id: string;
  label: string;
  category: ActivityCategory | "rest" | "money" | "outside";
}

export interface DailyCheckIn {
  id: string;
  promptId: string;
  prompt: string;
  status: DailyCheckInStatus;
  note?: string;
  createdAt: string;
}

export interface MoneyLesson {
  id: string;
  title: string;
  summary: string;
  screens: Array<{
    title: string;
    body: string;
    illustration: "coins" | "shield" | "clock" | "spread" | "warning" | "scam" | "buffer";
  }>;
  question: {
    prompt: string;
    options: string[];
    correctIndex: number;
  };
  trustedLinkLabel: string;
}

export interface MoneyLessonProgress {
  lessonId: string;
  completed: boolean;
  completedAt?: string;
}

export interface InvestmentReadinessCheck {
  basicsCovered: boolean | null;
  highCostDebtHandled: boolean | null;
  emergencyCashAvailable: boolean | null;
  canLeaveForFiveYears: boolean | null;
  longTermNotLossChasing: boolean | null;
  updatedAt: string;
}

export interface FutureCalculatorInput {
  weeklyAmount: number;
  isCustom: boolean;
}

export interface AccountabilityContact {
  name: string;
  phone?: string;
  message?: string;
}
