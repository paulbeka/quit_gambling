import { router } from "expo-router";
import { CheckCircle2, GraduationCap, WalletCards } from "lucide-react-native";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { Button, Text, TextInput } from "react-native-paper";

import { ChoiceChip } from "@/components/ChoiceChip";
import { EmptyState } from "@/components/EmptyState";
import { InfoRow } from "@/components/InfoRow";
import { Screen } from "@/components/Screen";
import { SectionCard } from "@/components/SectionCard";
import { SectionHeader } from "@/components/SectionHeader";
import { moneyDestinations, moneyLessons } from "@/data/seed";
import { isThisMonth } from "@/lib/dates";
import { formatCurrency } from "@/lib/format";
import {
  getMoneyDestinationTitle,
  selectCurrentSwap,
  useReclaimStore,
} from "@/store/useReclaimStore";
import { colors, spacing } from "@/theme/theme";
import { InvestmentReadinessCheck, MoneyDestinationKind } from "@/types/domain";

const contributionOptions = [10, 25, 50];
const readinessQuestions: Array<{
  key: keyof Omit<InvestmentReadinessCheck, "updatedAt">;
  label: string;
}> = [
  { key: "basicsCovered", label: "Are my rent, food, and bills covered?" },
  { key: "highCostDebtHandled", label: "Do I have high-cost debt I need to deal with first?" },
  { key: "emergencyCashAvailable", label: "Do I have some emergency cash available?" },
  { key: "canLeaveForFiveYears", label: "Can I leave this money untouched for at least five years?" },
  {
    key: "longTermNotLossChasing",
    label: "Am I investing for the long term, not to win losses back?",
  },
];

export default function MoneyScreen() {
  const currentSwap = useReclaimStore(selectCurrentSwap);
  const weeklySwaps = useReclaimStore((state) => state.weeklySwaps);
  const readiness = useReclaimStore((state) => state.investmentReadiness);
  const futureInput = useReclaimStore((state) => state.futureCalculatorInput);
  const progress = useReclaimStore((state) => state.moneyLessonProgress);
  const confirmMoneyRedirection = useReclaimStore((state) => state.confirmMoneyRedirection);
  const setInvestmentReadiness = useReclaimStore((state) => state.setInvestmentReadiness);
  const setFutureCalculatorInput = useReclaimStore((state) => state.setFutureCalculatorInput);
  const [destinationId, setDestinationId] = useState<MoneyDestinationKind>(
    currentSwap?.moneyPlan.destinations[0]?.destinationId ?? "buffer"
  );
  const [confirmedAmount, setConfirmedAmount] = useState(
    currentSwap?.moneyPlan.plannedAmount?.toString() ?? ""
  );
  const [note, setNote] = useState("");

  const plannedThisMonth = weeklySwaps
    .filter((swap) => isThisMonth(swap.createdAt))
    .reduce((total, swap) => total + (swap.moneyPlan.plannedAmount ?? 0), 0);
  const confirmedThisMonth = weeklySwaps
    .filter((swap) => swap.moneyRedirection?.status === "yes_redirected")
    .filter((swap) => swap.moneyRedirection && isThisMonth(swap.moneyRedirection.createdAt))
    .reduce((total, swap) => total + (swap.moneyRedirection?.confirmedAmount ?? 0), 0);

  const anyNo = readinessQuestions.some((question) => readiness[question.key] === false);
  const weeklyAmount = futureInput.weeklyAmount;
  const monthlyAmount = weeklyAmount * 4;
  const yearlyAmount = weeklyAmount * 52;

  const confirmStatus = (
    status: "yes_redirected" | "not_yet" | "used_differently" | "skipped"
  ) => {
    if (!currentSwap) {
      return;
    }

    const amount = Number(confirmedAmount);
    confirmMoneyRedirection(
      currentSwap.id,
      status,
      status === "yes_redirected" ? destinationId : undefined,
      status === "yes_redirected" && Number.isFinite(amount) ? amount : undefined,
      note
    );
  };

  return (
    <Screen>
      <SectionHeader
        eyebrow="Money Rebuild"
        title="Put the money somewhere better."
        body="This is part of your Weekly Swap, not a trading product."
      />

      <SectionCard title="Money redirected this month" tone="green">
        <View style={styles.iconRow}>
          <WalletCards color={colors.greenDark} size={24} />
          <View style={styles.flex}>
            <InfoRow label="Planned" value={formatCurrency(plannedThisMonth)} />
            <InfoRow label="Confirmed" value={formatCurrency(confirmedThisMonth)} />
          </View>
        </View>
        <Text style={styles.muted}>
          That is {formatCurrency(confirmedThisMonth)} moved toward your life instead of a bet.
        </Text>
      </SectionCard>

      {currentSwap ? (
        <SectionCard title="Did you put the money somewhere better?">
          <View style={styles.cardList}>
            <Button mode="contained" onPress={() => confirmStatus("yes_redirected")}>
              Yes, redirected
            </Button>
            <Button mode="outlined" onPress={() => confirmStatus("not_yet")}>
              Not yet
            </Button>
            <Button mode="outlined" onPress={() => confirmStatus("used_differently")}>
              I used some of it differently
            </Button>
            <Button mode="text" onPress={() => confirmStatus("skipped")}>
              Skip
            </Button>
          </View>
          <View style={styles.grid}>
            {moneyDestinations.slice(0, 4).map((destination) => (
              <ChoiceChip
                key={destination.id}
                selected={destinationId === destination.id}
                onPress={() => setDestinationId(destination.id)}
              >
                {destination.title}
              </ChoiceChip>
            ))}
          </View>
          <TextInput
            mode="outlined"
            label="Amount, optional"
            keyboardType="numeric"
            value={confirmedAmount}
            onChangeText={setConfirmedAmount}
          />
          <TextInput mode="outlined" label="Note, optional" value={note} onChangeText={setNote} />
        </SectionCard>
      ) : (
        <EmptyState
          title="No active swap"
          body="Create a Weekly Swap first, then confirm any planned redirection here."
        />
      )}

      <SectionCard title="Reclaim Future Calculator">
        <View style={styles.grid}>
          {contributionOptions.map((amount) => (
            <ChoiceChip
              key={amount}
              selected={!futureInput.isCustom && weeklyAmount === amount}
              onPress={() => setFutureCalculatorInput({ weeklyAmount: amount, isCustom: false })}
            >
              {formatCurrency(amount)} per week
            </ChoiceChip>
          ))}
          <ChoiceChip
            selected={futureInput.isCustom}
            onPress={() => setFutureCalculatorInput({ weeklyAmount, isCustom: true })}
          >
            Custom
          </ChoiceChip>
        </View>
        {futureInput.isCustom ? (
          <TextInput
            mode="outlined"
            label="Weekly amount"
            keyboardType="numeric"
            value={weeklyAmount.toString()}
            onChangeText={(text) =>
              setFutureCalculatorInput({
                weeklyAmount: Number(text) || 0,
                isCustom: true,
              })
            }
          />
        ) : null}
        <InfoRow
          label="Per month"
          value={`${formatCurrency(weeklyAmount)} each week is about ${formatCurrency(
            monthlyAmount
          )} per month.`}
        />
        <InfoRow
          label="One year"
          value={`Over one year, that is ${formatCurrency(yearlyAmount)} redirected.`}
        />
        <Text style={styles.muted}>
          Investing can grow over long periods, but returns are never guaranteed and values can fall.
        </Text>
      </SectionCard>

      <SectionCard title="Before investing, make sure the basics are in place.">
        {readinessQuestions.map((question) => (
          <View key={question.key} style={styles.questionRow}>
            <Text style={styles.question}>{question.label}</Text>
            <View style={styles.yesNo}>
              <ChoiceChip
                selected={readiness[question.key] === true}
                onPress={() => setInvestmentReadiness({ [question.key]: true })}
              >
                Yes
              </ChoiceChip>
              <ChoiceChip
                selected={readiness[question.key] === false}
                onPress={() => setInvestmentReadiness({ [question.key]: false })}
              >
                No
              </ChoiceChip>
            </View>
          </View>
        ))}
        {anyNo ? (
          <View style={styles.protectiveBox}>
            <Text style={styles.bold}>Your next best step is to protect your money, not invest it yet.</Text>
            <Text style={styles.muted}>
              Focus on life first, a buffer, debt-support resources, and future Weekly Swaps.
            </Text>
          </View>
        ) : null}
      </SectionCard>

      <SectionCard
        title="Investing without turning it into gambling"
        subtitle="Healthy investing should feel slow, diversified, and boring. If it feels urgent, exciting, or like a way to win losses back, pause."
      >
        {moneyLessons.map((lesson) => {
          const completed = progress.some((item) => item.lessonId === lesson.id && item.completed);
          return (
            <View key={lesson.id} style={styles.lessonRow}>
              <View style={styles.lessonText}>
                <Text style={styles.bold}>{lesson.title}</Text>
                <Text style={styles.muted}>{lesson.summary}</Text>
              </View>
              {completed ? <CheckCircle2 color={colors.greenDark} size={20} /> : null}
              <Button
                mode="outlined"
                icon={({ size, color }) => <GraduationCap size={size} color={color} />}
                onPress={() =>
                  router.push({ pathname: "/lesson/[lessonId]", params: { lessonId: lesson.id } })
                }
              >
                Open
              </Button>
            </View>
          );
        })}
      </SectionCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  iconRow: {
    flexDirection: "row",
    gap: spacing.md,
    alignItems: "flex-start",
  },
  flex: {
    flex: 1,
  },
  cardList: {
    gap: spacing.sm,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  questionRow: {
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  question: {
    color: colors.ink,
    fontWeight: "700",
    lineHeight: 21,
  },
  yesNo: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  lessonRow: {
    gap: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
    paddingBottom: spacing.md,
  },
  lessonText: {
    gap: spacing.xs,
  },
  protectiveBox: {
    gap: spacing.sm,
    borderRadius: 8,
    backgroundColor: colors.sage,
    padding: spacing.md,
  },
  bold: {
    color: colors.ink,
    fontWeight: "800",
    lineHeight: 21,
  },
  muted: {
    color: colors.muted,
    lineHeight: 21,
  },
});
