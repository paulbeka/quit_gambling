import * as Notifications from "expo-notifications";

import { notificationCopy } from "@/data/seed";
import { getRiskReviewDate, weekdayToNotificationValue } from "@/lib/dates";
import { RiskWindow } from "@/types/domain";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: false,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function requestNotificationPermission() {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) {
    return true;
  }

  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted;
}

export async function cancelNotifications(ids: string[]) {
  await Promise.all(ids.map((id) => Notifications.cancelScheduledNotificationAsync(id)));
}

export async function scheduleDailyCheckIn(hour: number, minute: number) {
  const granted = await requestNotificationPermission();
  if (!granted) {
    return undefined;
  }

  const body = notificationCopy[new Date().getDate() % notificationCopy.length];
  return Notifications.scheduleNotificationAsync({
    content: {
      title: "Reclaim",
      body,
      data: { route: "/(tabs)/home", kind: "daily-check-in" },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
    },
  });
}

export async function scheduleWeeklySwapPrompt(riskWindow: RiskWindow) {
  const granted = await requestNotificationPermission();
  if (!granted) {
    return undefined;
  }

  return Notifications.scheduleNotificationAsync({
    content: {
      title: "Choose one time to protect this week",
      body: "Your plan for this week is still here when you need it.",
      data: { route: "/swap", kind: "weekly-swap" },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
      weekday: weekdayToNotificationValue("Sunday"),
      hour: 18,
      minute: 30,
    },
  });
}

export async function scheduleSwapReview(riskWindow: RiskWindow) {
  const granted = await requestNotificationPermission();
  if (!granted) {
    return undefined;
  }

  return Notifications.scheduleNotificationAsync({
    content: {
      title: "How did your plan go?",
      body: "A quick check-in is ready when you are.",
      data: { route: "/(tabs)/home", kind: "swap-review" },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: getRiskReviewDate(riskWindow),
    },
  });
}
