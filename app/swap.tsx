import { zodResolver } from "@hookform/resolvers/zod";
import { router } from "expo-router";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { StyleSheet, View } from "react-native";
import { Button, Text, TextInput } from "react-native-paper";

import { ChoiceChip } from "@/components/ChoiceChip";
import { Screen } from "@/components/Screen";
import { SectionCard } from "@/components/SectionCard";
import { SectionHeader } from "@/components/SectionHeader";
import { activities, amountRanges, moneyDestinations, riskWindows } from "@/data/seed";
import { scheduleSwapReview } from "@/lib/notifications";
import { WeeklySwapFormValues, weeklySwapSchema } from "@/lib/schemas";
import { selectCurrentSwap, useReclaimStore } from "@/store/useReclaimStore";
import { colors, spacing } from "@/theme/theme";
import { ActivityCategory, MoneyDestinationKind } from "@/types/domain";

const categories: Array<{ id: ActivityCategory; title: string }> = [
  { id: "move", title: "Move" },
  { id: "meet", title: "Meet" },
  { id: "build", title: "Build" },
];

export default function WeeklySwapScreen() {
  const currentSwap = useReclaimStore(selectCurrentSwap);
  const saveWeeklySwap = useReclaimStore((state) => state.saveWeeklySwap);
  const updateSwapOutcome = useReclaimStore((state) => state.updateSwapOutcome);
  const [category, setCategory] = useState<ActivityCategory>(
    currentSwap?.activity.category ?? "move"
  );

  const {
    setValue,
    watch,
    trigger,
    handleSubmit,
    formState: { errors },
  } = useForm<WeeklySwapFormValues>({
    resolver: zodResolver(weeklySwapSchema),
    defaultValues: {
      riskWindowId: currentSwap?.riskWindow.id ?? riskWindows[1].id,
      activityId: activities.some((activity) => activity.id === currentSwap?.activity.id)
        ? currentSwap?.activity.id
        : "custom",
      customActivityName: currentSwap?.activity.name ?? "",
      approximateTime: currentSwap?.activity.approximateTime ?? "1 hour",
      locationOrPerson: currentSwap?.activity.locationOrPerson ?? "",
      amountRangeId:
        amountRanges.find((range) => range.label === currentSwap?.moneyPlan.rangeLabel)?.id ??
        "25-50",
      destinationIds:
        currentSwap?.moneyPlan.destinations.map((destination) => destination.destinationId) ?? [
          "buffer",
        ],
      personalReason: currentSwap?.personalReason ?? "",
    },
  });

  const values = watch();
  const visibleActivities = activities.filter((activity) => activity.category === category);

  const toggleDestination = (destination: MoneyDestinationKind) => {
    const exists = values.destinationIds.includes(destination);
    const next = exists
      ? values.destinationIds.filter((id) => id !== destination)
      : [...values.destinationIds, destination].slice(-2);
    setValue("destinationIds", next, { shouldValidate: true });
  };

  const onSubmit = async (formValues: WeeklySwapFormValues) => {
    const isValid = await trigger();
    if (!isValid) {
      return;
    }

    const swap = saveWeeklySwap(formValues);
    scheduleSwapReview(swap.riskWindow).catch(() => undefined);
    router.back();
  };

  return (
    <Screen>
      <SectionHeader
        eyebrow="Weekly Swap"
        title="Choose one risky time to protect this week."
        body="During this risky time, I will do this instead. The money I would usually gamble will go here instead."
      />

      <SectionCard title="1. High-risk time">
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
      </SectionCard>

      <SectionCard title="2. Replacement activity">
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
      </SectionCard>

      <SectionCard title="3. Planned redirection">
        <Text style={styles.muted}>Roughly how much would you usually gamble during this time?</Text>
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
        <Text style={styles.muted}>Where should that money go instead?</Text>
        <View style={styles.grid}>
          {moneyDestinations.slice(0, 4).map((destination) => (
            <ChoiceChip
              key={destination.id}
              selected={values.destinationIds.includes(destination.id)}
              onPress={() => toggleDestination(destination.id)}
            >
              {destination.title}
            </ChoiceChip>
          ))}
        </View>
      </SectionCard>

      <SectionCard title="Personal reason, optional">
        <TextInput
          mode="outlined"
          label="Why this change matters"
          value={values.personalReason}
          onChangeText={(text) => setValue("personalReason", text)}
        />
      </SectionCard>

      {currentSwap ? (
        <SectionCard title="How did your plan go?">
          <View style={styles.cardList}>
            <Button mode="contained-tonal" onPress={() => updateSwapOutcome(currentSwap.id, "completed")}>
              I completed it
            </Button>
            <Button
              mode="outlined"
              onPress={() => updateSwapOutcome(currentSwap.id, "partly_completed")}
            >
              I partly completed it
            </Button>
            <Button
              mode="outlined"
              onPress={() => updateSwapOutcome(currentSwap.id, "did_not_go_to_plan")}
            >
              It did not go to plan
            </Button>
          </View>
          {currentSwap.outcome === "did_not_go_to_plan" ? (
            <View style={styles.protectiveBox}>
              <Text style={styles.bold}>A difficult week does not erase progress.</Text>
              <Text style={styles.muted}>What is one protective action you can take now?</Text>
              <Button mode="outlined" onPress={() => router.push("/swap")}>
                Update next week's plan
              </Button>
              <Button mode="outlined" onPress={() => router.push("/(tabs)/block")}>
                Check my blocking setup
              </Button>
              <Button mode="outlined" onPress={() => router.push("/urge")}>
                Contact support
              </Button>
            </View>
          ) : null}
        </SectionCard>
      ) : null}

      <View style={styles.actions}>
        <Button mode="outlined" onPress={() => router.back()}>
          Cancel
        </Button>
        <Button mode="contained" onPress={handleSubmit(onSubmit)}>
          Save Weekly Swap
        </Button>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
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
  muted: {
    color: colors.muted,
    lineHeight: 21,
  },
  bold: {
    color: colors.ink,
    fontWeight: "800",
  },
  protectiveBox: {
    gap: spacing.sm,
    borderRadius: 8,
    backgroundColor: colors.sage,
    padding: spacing.md,
  },
  actions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: spacing.sm,
  },
});
