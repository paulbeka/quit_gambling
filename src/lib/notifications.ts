import Constants, { AppOwnership, ExecutionEnvironment } from "expo-constants";
import { Platform } from "react-native";

import { notificationCopy } from "@/data/seed";
import { getRiskReviewDate, weekdayToNotificationValue } from "@/lib/dates";
import { RiskWindow } from "@/types/domain";

type NotificationsModule = typeof import("expo-notifications");

let notificationsPromise: Promise<NotificationsModule | null> | null = null;
let notificationHandlerConfigured = false;

function isAndroidExpoGo() {
  return (
    Platform.OS === "android" &&
    Constants.executionEnvironment === ExecutionEnvironment.StoreClient &&
    Constants.appOwnership === AppOwnership.Expo
  );
}

async function getNotifications() {
  if (isAndroidExpoGo()) {
    return null;
  }

  notificationsPromise ??= import("expo-notifications")
    .then((Notifications) => {
      if (!notificationHandlerConfigured) {
        Notifications.setNotificationHandler({
          handleNotification: async () => ({
            shouldPlaySound: false,
            shouldSetBadge: false,
            shouldShowBanner: true,
            shouldShowList: true,
          }),
        });
        notificationHandlerConfigured = true;
      }

      return Notifications;
    })
    .catch(() => null);

  return notificationsPromise;
}

export async function requestNotificationPermission() {
  const Notifications = await getNotifications();
  if (!Notifications) {
    return false;
  }

  const current = await Notifications.getPermissionsAsync();
  if (current.granted) {
    return true;
  }

  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted;
}

export async function cancelNotifications(ids: string[]) {
  const Notifications = await getNotifications();
  if (!Notifications) {
    return;
  }

  await Promise.all(
    ids.map((id) => Notifications.cancelScheduledNotificationAsync(id).catch(() => undefined))
  );
}

export async function scheduleDailyCheckIn(hour: number, minute: number) {
  const Notifications = await getNotifications();
  if (!Notifications) {
    return undefined;
  }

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
  const Notifications = await getNotifications();
  if (!Notifications) {
    return undefined;
  }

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
  const Notifications = await getNotifications();
  if (!Notifications) {
    return undefined;
  }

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
