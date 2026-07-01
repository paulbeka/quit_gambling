import { zodResolver } from "@hookform/resolvers/zod";
import { router } from "expo-router";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { StyleSheet, View } from "react-native";
import { Button, ProgressBar, Switch, Text, TextInput } from "react-native-paper";

import { ChoiceChip } from "@/components/ChoiceChip";
import { Screen } from "@/components/Screen";
import { SectionCard } from "@/components/SectionCard";
import { SectionHeader } from "@/components/SectionHeader";
import {
  activities,
  amountRanges,
  blockingSteps,
  dailyAnchors,
  moneyDestinations,
  riskWindows,
} from "@/data/seed";
import { scheduleSwapReview, scheduleWeeklySwapPrompt } from "@/lib/notifications";
import { OnboardingFormValues, onboardingSchema } from "@/lib/schemas";
import { useReclaimStore } from "@/store/useReclaimStore";
import { colors, spacing } from "@/theme/theme";
import { ActivityCategory, BlockingStatus, BlockingStepKind } from "@/types/domain";

const steps = ["Risk", "Time", "Money", "Blocks", "Anchors"];
const categories: Array<{ id: ActivityCategory; title: string }> = [
  { id: "move", title: "Move" },
  { id: "meet", title: "Meet" },
  { id: "build", title: "Build" },
];

export default function OnboardingScreen() {
  const [step, setStep] = useState(0);
  const [category, setCategory] = useState<ActivityCategory>("move");
  const [blockingStatuses, setBlockingStatuses] = useState<
    Partial<Record<BlockingStepKind, BlockingStatus>>
  >({});
  const completeOnboarding = useReclaimStore((state) => state.completeOnboarding);

  const {
    setValue,
    watch,
    trigger,
    handleSubmit,
    formState: { errors },
  } = useForm<OnboardingFormValues>({
    resolver: zodResolver(onboardingSchema),
    defaultValues: {
      riskWindowId: riskWindows[1].id,
      customRiskLabel: "",
      activityId: "football",
      customActivityName: "",
      approximateTime: "1 hour",
      locationOrPerson: "",
      amountRangeId: "25-50",
      destinationIds: ["buffer"],
      anchorIds: [],
      personalReason: "",
    },
  });

  const values = watch();
  const visibleActivities = useMemo(
    () => activities.filter((activity) => activity.category === category),
    [category]
  );

  const selectDestination = (destinationId: string) => {
    const current = values.destinationIds;
    const exists = current.includes(destinationId);
    const next = exists
      ? current.filter((id) => id !== destinationId)
      : [...current, destinationId].slice(-2);
    setValue("destinationIds", next, { shouldValidate: true });
  };

  const selectAnchor = (anchorId: string) => {
    const current = values.anchorIds;
    const exists = current.includes(anchorId);
    const next = exists
      ? current.filter((id) => id !== anchorId)
      : current.length < 3
        ? [...current, anchorId]
        : current;
    setValue("anchorIds", next, { shouldValidate: true });
  };

  const next = async () => {
    const fieldsByStep: Array<Array<keyof OnboardingFormValues>> = [
      ["riskWindowId"],
      ["activityId", "approximateTime"],
      ["amountRangeId", "destinationIds"],
      [],
      [],
    ];
    const isValid = await trigger(fieldsByStep[step]);
    if (isValid) {
      setStep((current) => Math.min(current + 1, steps.length - 1));
    }
  };

  const onSubmit = (formValues: OnboardingFormValues) => {
    const swap = completeOnboarding(formValues, blockingStatuses);
    scheduleSwapReview(swap.riskWindow).catch(() => undefined);
    scheduleWeeklySwapPrompt(swap.riskWindow).catch(() => undefined);
    router.replace("/(tabs)/home");
  };

  return (
    <Screen>
      <SectionHeader
        eyebrow="Reclaim"
        title="Block the bet. Plan the gap."
        body="Set up one practical plan for this week. You can change every part later."
      />

      <ProgressBar progress={(step + 1) / steps.length} color={colors.greenDark} />
      <Text style={styles.progressText}>
        {steps[step]} - step {step + 1} of {steps.length}
      </Text>

      {step === 0 ? (
        <SectionCard title="When are you most likely to gamble?">
          <View style={styles.grid}>
            {riskWindows.map((riskWindow) => (
              <ChoiceChip
                key={riskWindow.id}
                selected={values.riskWindowId === riskWindow.id}
                onPress={() => setValue("riskWindowId", riskWindow.id, { shouldValidate: true })}
              >
                {riskWindow.label}
              </ChoiceChip>
            ))}
          </View>
          {values.riskWindowId === "custom" ? (
            <TextInput
              mode="outlined"
              label="Custom label"
              value={values.customRiskLabel}
              onChangeText={(text) => setValue("customRiskLabel", text)}
            />
          ) : null}
          {errors.riskWindowId ? <Text style={styles.error}>{errors.riskWindowId.message}</Text> : null}
        </SectionCard>
      ) : null}

      {step === 1 ? (
        <SectionCard title="What will replace that time this week?">
          <View style={styles.segment}>
            {categories.map((item) => (
              <ChoiceChip
                key={item.id}
                selected={category === item.id}
                onPress={() => setCategory(item.id)}
              >
                {item.title}
              </ChoiceChip>
            ))}
          </View>
          <View style={styles.grid}>
            {visibleActivities.map((activity) => (
              <ChoiceChip
                key={activity.id}
                selected={values.activityId === activity.id}
                onPress={() => {
                  setValue("activityId", activity.id, { shouldValidate: true });
                  setValue("approximateTime", activity.approximateTime ?? "1 hour", {
                    shouldValidate: true,
                  });
                }}
              >
                {activity.name}
              </ChoiceChip>
            ))}
            <ChoiceChip
              selected={values.activityId === "custom"}
              onPress={() => setValue("activityId", "custom", { shouldValidate: true })}
            >
              Type my own
            </ChoiceChip>
          </View>
          {values.activityId === "custom" ? (
            <TextInput
              mode="outlined"
              label="Activity name"
              value={values.customActivityName}
              onChangeText={(text) => setValue("customActivityName", text)}
            />
          ) : null}
          <TextInput
            mode="outlined"
            label="Approximate time"
            value={values.approximateTime}
            onChangeText={(text) => setValue("approximateTime", text, { shouldValidate: true })}
            error={Boolean(errors.approximateTime)}
          />
          <TextInput
            mode="outlined"
            label="Location or person involved"
            value={values.locationOrPerson}
            onChangeText={(text) => setValue("locationOrPerson", text)}
          />
          {errors.approximateTime ? (
            <Text style={styles.error}>{errors.approximateTime.message}</Text>
          ) : null}
        </SectionCard>
      ) : null}

      {step === 2 ? (
        <SectionCard title="What should this money do instead this week?">
          <Text style={styles.bodyText}>Roughly how much would you usually gamble during this time?</Text>
          <View style={styles.grid}>
            {amountRanges.map((range) => (
              <ChoiceChip
                key={range.id}
                selected={values.amountRangeId === range.id}
                onPress={() => setValue("amountRangeId", range.id, { shouldValidate: true })}
              >
                {range.label}
              </ChoiceChip>
            ))}
          </View>
          <Text style={styles.bodyText}>Choose one or two planned redirection destinations.</Text>
          <View style={styles.cardList}>
            {moneyDestinations.slice(0, 4).map((destination) => (
              <ChoiceChip
                key={destination.id}
                selected={values.destinationIds.includes(destination.id)}
                onPress={() => selectDestination(destination.id)}
              >
                {destination.title}
              </ChoiceChip>
            ))}
          </View>
          {errors.destinationIds ? <Text style={styles.error}>Choose at least one destination.</Text> : null}
        </SectionCard>
      ) : null}

      {step === 3 ? (
        <SectionCard
          title="Have you set up at least one gambling block?"
          subtitle="Practical barriers work best together. One block can create time and distance. A plan for that time helps make the change stick."
        >
          {blockingSteps.map((stepItem) => {
            const status = blockingStatuses[stepItem.id] ?? "not_yet";
            return (
              <View key={stepItem.id} style={styles.blockRow}>
                <View style={styles.blockText}>
                  <Text variant="titleSmall" style={styles.bold}>
                    {stepItem.title}
                  </Text>
                  <Text variant="bodyMedium" style={styles.muted}>
                    {stepItem.explanation}
                  </Text>
                  <Text variant="bodySmall" style={styles.muted}>
                    {stepItem.estimatedSetupTime}
                  </Text>
                </View>
                <View style={styles.switchWrap}>
                  <Text variant="labelMedium">{status === "done" ? "Done" : "Not yet"}</Text>
                  <Switch
                    value={status === "done"}
                    onValueChange={(done) =>
                      setBlockingStatuses((current) => ({
                        ...current,
                        [stepItem.id]: done ? "done" : "not_yet",
                      }))
                    }
                  />
                </View>
              </View>
            );
          })}
        </SectionCard>
      ) : null}

      {step === 4 ? (
        <SectionCard title="What would you like more of in your week?">
          <Text style={styles.bodyText}>Choose up to three, or skip and edit them later.</Text>
          <View style={styles.grid}>
            {dailyAnchors.map((anchor) => (
              <ChoiceChip
                key={anchor.id}
                selected={values.anchorIds.includes(anchor.id)}
                disabled={!values.anchorIds.includes(anchor.id) && values.anchorIds.length >= 3}
                onPress={() => selectAnchor(anchor.id)}
              >
                {anchor.label}
              </ChoiceChip>
            ))}
          </View>
          <TextInput
            mode="outlined"
            label="Personal reason, optional"
            value={values.personalReason}
            onChangeText={(text) => setValue("personalReason", text)}
          />
        </SectionCard>
      ) : null}

      <View style={styles.actions}>
        {step > 0 ? (
          <Button mode="outlined" onPress={() => setStep((current) => current - 1)}>
            Back
          </Button>
        ) : null}
        {step < steps.length - 1 ? (
          <Button mode="contained" onPress={next}>
            Continue
          </Button>
        ) : (
          <Button mode="contained" onPress={handleSubmit(onSubmit)}>
            Create my Weekly Swap
          </Button>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  progressText: {
    marginTop: spacing.sm,
    marginBottom: spacing.lg,
    color: colors.muted,
    fontWeight: "700",
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  segment: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  cardList: {
    gap: spacing.sm,
  },
  bodyText: {
    color: colors.muted,
    lineHeight: 21,
  },
  blockRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  blockText: {
    flex: 1,
    gap: spacing.xs,
  },
  switchWrap: {
    alignItems: "center",
    gap: spacing.xs,
  },
  bold: {
    color: colors.ink,
    fontWeight: "800",
  },
  muted: {
    color: colors.muted,
    lineHeight: 20,
  },
  error: {
    color: colors.danger,
  },
  actions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: spacing.sm,
    marginTop: spacing.md,
  },
});
