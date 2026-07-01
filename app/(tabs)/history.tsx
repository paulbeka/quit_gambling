import { StyleSheet, View } from "react-native";
import { Text } from "react-native-paper";

import { EmptyState } from "@/components/EmptyState";
import { InfoRow } from "@/components/InfoRow";
import { Screen } from "@/components/Screen";
import { SectionCard } from "@/components/SectionCard";
import { SectionHeader } from "@/components/SectionHeader";
import { isThisMonth } from "@/lib/dates";
import { formatCurrency, formatTimeRange } from "@/lib/format";
import { getMoneyDestinationTitle, useReclaimStore } from "@/store/useReclaimStore";
import { colors, spacing } from "@/theme/theme";
import { WeeklySwapOutcome } from "@/types/domain";

const outcomeLabel: Record<WeeklySwapOutcome, string> = {
  planned: "planned",
  completed: "completed",
  partly_completed: "partly completed",
  did_not_go_to_plan: "did not go to plan",
};

export default function HistoryScreen() {
  const weeklySwaps = useReclaimStore((state) => state.weeklySwaps);
  const swapsThisMonth = weeklySwaps.filter((swap) => isThisMonth(swap.updatedAt));
  const completedThisMonth = swapsThisMonth.filter((swap) => swap.outcome === "completed").length;
  const confirmedThisMonth = weeklySwaps
    .filter((swap) => swap.moneyRedirection?.status === "yes_redirected")
    .filter((swap) => swap.moneyRedirection && isThisMonth(swap.moneyRedirection.createdAt))
    .reduce((total, swap) => total + (swap.moneyRedirection?.confirmedAmount ?? 0), 0);

  return (
    <Screen>
      <SectionHeader
        eyebrow="History"
        title="Past Weekly Swaps"
        body="A simple record of plans and confirmed redirections."
      />

      <View style={styles.summaryRow}>
        <SectionCard title="Swaps completed this month">
          <Text variant="headlineMedium" style={styles.metric}>
            {completedThisMonth}
          </Text>
        </SectionCard>
        <SectionCard title="Money redirected this month">
          <Text variant="headlineMedium" style={styles.metric}>
            {formatCurrency(confirmedThisMonth)}
          </Text>
        </SectionCard>
      </View>

      {weeklySwaps.length === 0 ? (
        <EmptyState
          title="No swaps yet"
          body="Your past Weekly Swaps will appear here after you create them."
        />
      ) : (
        weeklySwaps.map((swap) => {
          const moneyDestination = swap.moneyPlan.destinations[0]?.destinationId;
          const confirmedAmount = swap.moneyRedirection?.confirmedAmount;

          return (
            <SectionCard key={swap.id} title={new Date(swap.weekStartsOn).toDateString()}>
              <InfoRow
                label="Risky time"
                value={`${swap.riskWindow.day}, ${formatTimeRange(
                  swap.riskWindow.startTime,
                  swap.riskWindow.endTime
                )}`}
                detail={swap.riskWindow.label}
              />
              <InfoRow
                label="Replacement activity"
                value={swap.activity.name}
                detail={swap.activity.locationOrPerson}
              />
              <InfoRow
                label="Money destination"
                value={moneyDestination ? getMoneyDestinationTitle(moneyDestination) : "Not set"}
                detail={
                  confirmedAmount
                    ? `${formatCurrency(confirmedAmount)} confirmed`
                    : swap.moneyPlan.rangeLabel
                }
              />
              <InfoRow label="Outcome" value={outcomeLabel[swap.outcome]} />
            </SectionCard>
          );
        })
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  summaryRow: {
    gap: spacing.xs,
  },
  metric: {
    color: colors.navy,
    fontWeight: "800",
  },
});
