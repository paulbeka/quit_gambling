import { router } from "expo-router";
import { CheckCircle2, Clock, Edit3, HelpCircle, WalletCards } from "lucide-react-native";
import { StyleSheet, View } from "react-native";
import { Button, Text } from "react-native-paper";

import { EmptyState } from "@/components/EmptyState";
import { InfoRow } from "@/components/InfoRow";
import { Screen } from "@/components/Screen";
import { SectionCard } from "@/components/SectionCard";
import { SectionHeader } from "@/components/SectionHeader";
import { dailyPrompts, moneyLessons } from "@/data/seed";
import { describeCountdown, getNextRiskDate, isThisMonth } from "@/lib/dates";
import { formatCurrency, formatTimeRange } from "@/lib/format";
import {
  getMoneyDestinationTitle,
  selectCurrentSwap,
  useReclaimStore,
} from "@/store/useReclaimStore";
import { colors, spacing } from "@/theme/theme";

export default function HomeScreen() {
  const currentSwap = useReclaimStore(selectCurrentSwap);
  const blockingReminder = useReclaimStore((state) =>
    state.blockingSteps.find((step) => step.status !== "done")
  );
  const weeklySwaps = useReclaimStore((state) => state.weeklySwaps);
  const addDailyCheckIn = useReclaimStore((state) => state.addDailyCheckIn);
  const updateSwapOutcome = useReclaimStore((state) => state.updateSwapOutcome);
  const prompt = dailyPrompts[new Date().getDate() % dailyPrompts.length];

  const confirmedThisMonth = weeklySwaps
    .filter((swap) => swap.moneyRedirection?.status === "yes_redirected")
    .filter((swap) => swap.moneyRedirection && isThisMonth(swap.moneyRedirection.createdAt))
    .reduce((total, swap) => total + (swap.moneyRedirection?.confirmedAmount ?? 0), 0);

  if (!currentSwap) {
    return (
      <Screen>
        <SectionHeader
          eyebrow="Reclaim"
          title="Plan one risky time"
          body="Your Weekly Swap will sit here once you create it."
        />
        <EmptyState
          title="No Weekly Swap yet"
          body="Choose one risky time to protect this week, then decide what time and money will do instead."
        />
        <Button mode="contained" onPress={() => router.push("/swap")} style={styles.topButton}>
          Create Weekly Swap
        </Button>
      </Screen>
    );
  }

  const moneyLines = currentSwap.moneyPlan.destinations.map((destination) => {
    const title = getMoneyDestinationTitle(destination.destinationId).toLowerCase();
    return destination.plannedAmount
      ? `${formatCurrency(destination.plannedAmount)} to ${title}`
      : title;
  });
  const countdown = describeCountdown(getNextRiskDate(currentSwap.riskWindow));
  const lesson = moneyLessons[0];

  return (
    <Screen>
      <SectionHeader
        eyebrow="Home"
        title="This week's plan"
        body="One protected window, one real plan, one calmer money choice."
      />

      <SectionCard title="This Week's Swap" tone="dark">
        <InfoRow
          inverse
          label="Your risky time"
          value={`${currentSwap.riskWindow.day}, ${formatTimeRange(
            currentSwap.riskWindow.startTime,
            currentSwap.riskWindow.endTime
          )}`}
          detail={currentSwap.riskWindow.label}
        />
        <InfoRow
          inverse
          label="Your time plan"
          value={`${currentSwap.activity.name} at ${currentSwap.activity.approximateTime}`}
          detail={currentSwap.activity.locationOrPerson}
        />
        <InfoRow
          inverse
          label="Your money plan"
          value={moneyLines.join("\n")}
          detail="This is a planned redirection, not a score."
        />
        <View style={styles.actionGrid}>
          <Button
            mode="contained"
            icon={({ size, color }) => <Edit3 size={size} color={color} />}
            onPress={() => router.push("/swap")}
          >
            Edit this week's swap
          </Button>
          <Button
            mode="outlined"
            textColor={colors.surface}
            icon={({ size, color }) => <CheckCircle2 size={size} color={color} />}
            onPress={() => updateSwapOutcome(currentSwap.id, "completed")}
          >
            Mark as completed
          </Button>
          <Button
            mode="text"
            textColor={colors.surface}
            icon={({ size, color }) => <HelpCircle size={size} color={color} />}
            onPress={() => router.push("/urge")}
          >
            I need help right now
          </Button>
        </View>
      </SectionCard>

      <SectionCard title="Today">
        <Text variant="titleMedium" style={styles.prompt}>
          {prompt.text}
        </Text>
        <View style={styles.inlineActions}>
          <Button
            mode="contained-tonal"
            onPress={() => addDailyCheckIn(prompt.id, prompt.text, "done")}
          >
            Done
          </Button>
          <Button
            mode="outlined"
            onPress={() => {
              addDailyCheckIn(prompt.id, prompt.text, "planned");
              router.push("/swap");
            }}
          >
            Plan it
          </Button>
          <Button mode="text" onPress={() => addDailyCheckIn(prompt.id, prompt.text, "skipped")}>
            Skip
          </Button>
        </View>
      </SectionCard>

      <View style={styles.smallGrid}>
        <SectionCard title="Next high-risk window">
          <View style={styles.iconRow}>
            <Clock color={colors.greenDark} size={22} />
            <Text variant="headlineSmall" style={styles.metric}>
              {countdown}
            </Text>
          </View>
          <Text style={styles.muted}>{currentSwap.riskWindow.label}</Text>
        </SectionCard>

        {blockingReminder ? (
          <SectionCard title="Blocking reminder">
            <Text style={styles.muted}>{blockingReminder.title} is still marked not yet.</Text>
            <Button mode="outlined" onPress={() => router.push("/(tabs)/block")}>
              Check setup
            </Button>
          </SectionCard>
        ) : null}

        <SectionCard title="Money redirected this month">
          <View style={styles.iconRow}>
            <WalletCards color={colors.greenDark} size={22} />
            <Text variant="headlineSmall" style={styles.metric}>
              {formatCurrency(confirmedThisMonth)}
            </Text>
          </View>
          <Text style={styles.muted}>Moved toward your life instead of a bet.</Text>
        </SectionCard>

        <SectionCard title="Money Rebuild">
          <Text variant="titleSmall" style={styles.bold}>
            {lesson.title}
          </Text>
          <Text style={styles.muted}>{lesson.summary}</Text>
          <Button mode="outlined" onPress={() => router.push("/money")}>
            Open lesson path
          </Button>
        </SectionCard>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  topButton: {
    marginTop: spacing.lg,
  },
  actionGrid: {
    gap: spacing.sm,
  },
  inlineActions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  prompt: {
    color: colors.ink,
    fontWeight: "700",
  },
  smallGrid: {
    gap: spacing.xs,
  },
  iconRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  metric: {
    color: colors.navy,
    fontWeight: "800",
  },
  muted: {
    color: colors.muted,
    lineHeight: 20,
  },
  bold: {
    color: colors.ink,
    fontWeight: "800",
  },
});
