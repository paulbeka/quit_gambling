import { RiskWindow, Weekday } from "@/types/domain";

const weekdayIndex: Record<Weekday, number> = {
  Sunday: 0,
  Monday: 1,
  Tuesday: 2,
  Wednesday: 3,
  Thursday: 4,
  Friday: 5,
  Saturday: 6,
};

export function startOfWeek(date = new Date()) {
  const copy = new Date(date);
  const day = copy.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  copy.setDate(copy.getDate() + diff);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

export function getWeekStartIso(date = new Date()) {
  return startOfWeek(date).toISOString();
}

export function getNextRiskDate(riskWindow: RiskWindow, from = new Date()) {
  const next = new Date(from);
  const targetDay = weekdayIndex[riskWindow.day];
  const [hour, minute] = riskWindow.startTime.split(":").map(Number);
  const daysUntil = (targetDay - next.getDay() + 7) % 7;
  next.setDate(next.getDate() + daysUntil);
  next.setHours(hour || 0, minute || 0, 0, 0);

  if (next <= from) {
    next.setDate(next.getDate() + 7);
  }

  return next;
}

export function getRiskReviewDate(riskWindow: RiskWindow) {
  const nextRisk = getNextRiskDate(riskWindow);
  const [endHour, endMinute] = riskWindow.endTime.split(":").map(Number);
  const review = new Date(nextRisk);
  review.setHours(endHour || 18, endMinute || 0, 0, 0);
  review.setMinutes(review.getMinutes() + 30);

  if (review <= nextRisk) {
    review.setDate(review.getDate() + 1);
  }

  return review;
}

export function describeCountdown(target: Date, from = new Date()) {
  const diffMs = Math.max(0, target.getTime() - from.getTime());
  const totalMinutes = Math.ceil(diffMs / 60000);
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes - days * 24 * 60) / 60);
  const minutes = totalMinutes % 60;

  if (days > 0) {
    return `${days}d ${hours}h`;
  }

  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }

  return `${minutes}m`;
}

export function isThisMonth(iso: string, now = new Date()) {
  const date = new Date(iso);
  return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
}

export function weekdayToNotificationValue(day: Weekday) {
  return weekdayIndex[day] + 1;
}
