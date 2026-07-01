import { router } from "expo-router";
import { MessageCircle, Phone, ShieldCheck } from "lucide-react-native";
import { useEffect, useMemo, useState } from "react";
import { Alert, Linking, StyleSheet, View } from "react-native";
import { Button, ProgressBar, Text, TextInput } from "react-native-paper";

import { ChoiceChip } from "@/components/ChoiceChip";
import { InfoRow } from "@/components/InfoRow";
import { Screen } from "@/components/Screen";
import { SectionCard } from "@/components/SectionCard";
import { SectionHeader } from "@/components/SectionHeader";
import { personalReasons } from "@/data/seed";
import { formatCurrency, formatTimeRange } from "@/lib/format";
import {
  getMoneyDestinationTitle,
  selectCurrentSwap,
  useReclaimStore,
} from "@/store/useReclaimStore";
import { colors, spacing } from "@/theme/theme";

const groundingActions = [
  "Take a short walk",
  "Drink water",
  "Shower",
  "Put your phone in another room",
  "Breathe slowly for one minute",
];

export default function UrgeScreen() {
  const [step, setStep] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(10 * 60);
  const [selectedAction, setSelectedAction] = useState(groundingActions[0]);
  const [reasonText, setReasonText] = useState("");
  const currentSwap = useReclaimStore(selectCurrentSwap);
  const contact = useReclaimStore((state) => state.profile.accountabilityContact);
  const savedReasons = useReclaimStore((state) => state.profile.personalReasons);
  const addPersonalReason = useReclaimStore((state) => state.addPersonalReason);

  useEffect(() => {
    if (step !== 0 || secondsLeft <= 0) {
      return undefined;
    }

    const interval = setInterval(() => {
      setSecondsLeft((current) => Math.max(0, current - 1));
    }, 1000);

    return () => clearInterval(interval);
  }, [secondsLeft, step]);

  const timerLabel = useMemo(() => {
    const minutes = Math.floor(secondsLeft / 60)
      .toString()
      .padStart(2, "0");
    const seconds = (secondsLeft % 60).toString().padStart(2, "0");
    return `${minutes}:${seconds}`;
  }, [secondsLeft]);

  const message =
    contact?.message ??
    "I am having a strong urge to gamble right now. Could you check in with me for ten minutes?";

  const callContact = () => {
    if (!contact?.phone) {
      Alert.alert("No phone number", "Add an accountability contact in Profile.");
      return;
    }
    Linking.openURL(`tel:${contact.phone}`).catch(() => undefined);
  };

  const textContact = () => {
    if (!contact?.phone) {
      Alert.alert("No phone number", "Add an accountability contact in Profile.");
      return;
    }
    Linking.openURL(`sms:${contact.phone}?body=${encodeURIComponent(message)}`).catch(
      () => undefined
    );
  };

  const saveReason = (reason: string) => {
    addPersonalReason(reason);
    setReasonText("");
  };

  return (
    <Screen>
      <SectionHeader
        eyebrow="Urge mode"
        title="You do not need to decide anything for the next 10 minutes."
        body="Stay with one small protective action. Your plan is still here."
      />
      <ProgressBar progress={(step + 1) / 4} color={colors.greenDark} />
      <Text style={styles.progressText}>Step {step + 1} of 4</Text>

      {step === 0 ? (
        <SectionCard title="Pause">
          <Text variant="displaySmall" style={styles.timer}>
            {timerLabel}
          </Text>
          <Text style={styles.muted}>Choose one grounding action for this pause.</Text>
          <View style={styles.grid}>
            {groundingActions.map((action) => (
              <ChoiceChip
                key={action}
                selected={selectedAction === action}
                onPress={() => setSelectedAction(action)}
              >
                {action}
              </ChoiceChip>
            ))}
          </View>
        </SectionCard>
      ) : null}

      {step === 1 ? (
        <SectionCard title="Return to the plan">
          {currentSwap ? (
            <>
              <InfoRow
                label="Risky time"
                value={`${currentSwap.riskWindow.day}, ${formatTimeRange(
                  currentSwap.riskWindow.startTime,
                  currentSwap.riskWindow.endTime
                )}`}
                detail={currentSwap.riskWindow.label}
              />
              <InfoRow
                label="Planned activity"
                value={currentSwap.activity.name}
                detail={currentSwap.activity.locationOrPerson}
              />
              <InfoRow
                label="Money destination"
                value={
                  currentSwap.moneyPlan.destinations[0]
                    ? getMoneyDestinationTitle(currentSwap.moneyPlan.destinations[0].destinationId)
                    : "Not set"
                }
                detail={formatCurrency(currentSwap.moneyPlan.plannedAmount)}
              />
            </>
          ) : (
            <Text style={styles.muted}>Create a Weekly Swap after this pause.</Text>
          )}
          <Text style={styles.bold}>Personal reasons</Text>
          <View style={styles.cardList}>
            {[...savedReasons, ...personalReasons]
              .filter((reason, index, list) => list.indexOf(reason) === index)
              .slice(0, 6)
              .map((reason) => (
                <ChoiceChip key={reason} onPress={() => saveReason(reason)}>
                  {reason}
                </ChoiceChip>
              ))}
          </View>
          <TextInput
            mode="outlined"
            label="Add your own reason"
            value={reasonText}
            onChangeText={setReasonText}
          />
          <Button mode="outlined" disabled={!reasonText.trim()} onPress={() => saveReason(reasonText)}>
            Save reason
          </Button>
        </SectionCard>
      ) : null}

      {step === 2 ? (
        <SectionCard title="Contact someone">
          {contact?.name ? (
            <>
              <Text style={styles.bold}>{contact.name}</Text>
              <Text style={styles.muted}>{message}</Text>
              <View style={styles.inlineActions}>
                <Button
                  mode="contained"
                  icon={({ size, color }) => <Phone size={size} color={color} />}
                  onPress={callContact}
                >
                  Call
                </Button>
                <Button
                  mode="outlined"
                  icon={({ size, color }) => <MessageCircle size={size} color={color} />}
                  onPress={textContact}
                >
                  Text
                </Button>
              </View>
            </>
          ) : (
            <>
              <Text style={styles.muted}>No accountability contact is set yet.</Text>
              <Button mode="outlined" onPress={() => router.push("/(tabs)/profile")}>
                Add contact in Profile
              </Button>
            </>
          )}
        </SectionCard>
      ) : null}

      {step === 3 ? (
        <SectionCard title="Support">
          <View style={styles.supportCard}>
            <ShieldCheck color={colors.greenDark} size={22} />
            <View style={styles.flex}>
              <Text style={styles.bold}>GamCare / National Gambling Helpline</Text>
              <Text style={styles.muted}>Support resource placeholder.</Text>
            </View>
          </View>
          <View style={styles.supportCard}>
            <ShieldCheck color={colors.greenDark} size={22} />
            <View style={styles.flex}>
              <Text style={styles.bold}>Emergency mental-health support</Text>
              <Text style={styles.muted}>If you are at immediate risk, contact emergency services.</Text>
            </View>
          </View>
          <View style={styles.supportCard}>
            <ShieldCheck color={colors.greenDark} size={22} />
            <View style={styles.flex}>
              <Text style={styles.bold}>Contact someone trusted</Text>
              <Text style={styles.muted}>A short check-in can create time and distance.</Text>
            </View>
          </View>
          <Text style={styles.muted}>
            Reclaim is not an emergency service, therapy, or medical treatment.
          </Text>
        </SectionCard>
      ) : null}

      <View style={styles.actions}>
        <Button mode="outlined" onPress={() => (step === 0 ? router.back() : setStep(step - 1))}>
          Back
        </Button>
        {step < 3 ? (
          <Button mode="contained" onPress={() => setStep(step + 1)}>
            Continue
          </Button>
        ) : (
          <Button mode="contained" onPress={() => router.back()}>
            Close
          </Button>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  progressText: {
    color: colors.muted,
    marginTop: spacing.sm,
    marginBottom: spacing.lg,
    fontWeight: "700",
  },
  timer: {
    color: colors.navy,
    fontWeight: "800",
    textAlign: "center",
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  cardList: {
    gap: spacing.sm,
  },
  inlineActions: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  supportCard: {
    flexDirection: "row",
    gap: spacing.md,
    borderRadius: 8,
    backgroundColor: colors.sage,
    padding: spacing.md,
  },
  flex: {
    flex: 1,
  },
  actions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: spacing.sm,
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
