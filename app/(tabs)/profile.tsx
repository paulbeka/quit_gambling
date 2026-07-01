import { router } from "expo-router";
import { Download, Trash2 } from "lucide-react-native";
import { Alert, Share, StyleSheet, View } from "react-native";
import { Button, Divider, Switch, Text, TextInput } from "react-native-paper";

import { ChoiceChip } from "@/components/ChoiceChip";
import { Screen } from "@/components/Screen";
import { SectionCard } from "@/components/SectionCard";
import { SectionHeader } from "@/components/SectionHeader";
import { dailyAnchors, moneyDestinations } from "@/data/seed";
import { cancelNotifications, scheduleDailyCheckIn } from "@/lib/notifications";
import { useReclaimStore } from "@/store/useReclaimStore";
import { colors, spacing } from "@/theme/theme";
import { ActivityCategory, MoneyDestinationKind } from "@/types/domain";

const activityCategories: Array<{ id: ActivityCategory; label: string }> = [
  { id: "move", label: "Move" },
  { id: "meet", label: "Meet" },
  { id: "build", label: "Build" },
];

const notificationTimes = [
  { label: "9:00", hour: 9, minute: 0 },
  { label: "18:30", hour: 18, minute: 30 },
  { label: "20:30", hour: 20, minute: 30 },
];

export default function ProfileScreen() {
  const profile = useReclaimStore((state) => state.profile);
  const setDailyAnchors = useReclaimStore((state) => state.setDailyAnchors);
  const setActivityPreferences = useReclaimStore((state) => state.setActivityPreferences);
  const setMoneyDestinations = useReclaimStore((state) => state.setMoneyDestinations);
  const setAccountabilityContact = useReclaimStore((state) => state.setAccountabilityContact);
  const setNotificationPreferences = useReclaimStore((state) => state.setNotificationPreferences);
  const deleteAllData = useReclaimStore((state) => state.deleteAllData);
  const preferences = profile.notificationPreferences;

  const toggleAnchor = (anchorId: string) => {
    const exists = profile.dailyAnchors.includes(anchorId);
    const next = exists
      ? profile.dailyAnchors.filter((id) => id !== anchorId)
      : profile.dailyAnchors.length < 3
        ? [...profile.dailyAnchors, anchorId]
        : profile.dailyAnchors;
    setDailyAnchors(next);
  };

  const toggleCategory = (category: ActivityCategory) => {
    const exists = profile.activityPreferences.includes(category);
    const next = exists
      ? profile.activityPreferences.filter((item) => item !== category)
      : [...profile.activityPreferences, category];
    setActivityPreferences(next);
  };

  const toggleDestination = (destination: MoneyDestinationKind) => {
    const exists = profile.moneyDestinations.includes(destination);
    const next = exists
      ? profile.moneyDestinations.filter((item) => item !== destination)
      : [...profile.moneyDestinations, destination];
    setMoneyDestinations(next);
  };

  const enableNotifications = async (enabled: boolean) => {
    await cancelNotifications(preferences.scheduledIds);
    if (!enabled) {
      setNotificationPreferences({ enabled: false, paused: false, scheduledIds: [] });
      return;
    }

    const id = await scheduleDailyCheckIn(preferences.hour, preferences.minute);
    setNotificationPreferences({
      enabled: Boolean(id),
      paused: false,
      scheduledIds: id ? [id] : [],
    });
  };

  const setNotificationTime = async (hour: number, minute: number) => {
    await cancelNotifications(preferences.scheduledIds);
    const nextPreferences = { hour, minute, scheduledIds: [] as string[] };
    if (preferences.enabled && !preferences.paused) {
      const id = await scheduleDailyCheckIn(hour, minute);
      nextPreferences.scheduledIds = id ? [id] : [];
    }
    setNotificationPreferences(nextPreferences);
  };

  const setPaused = async (paused: boolean) => {
    await cancelNotifications(preferences.scheduledIds);
    if (paused || !preferences.enabled) {
      setNotificationPreferences({ paused, scheduledIds: [] });
      return;
    }

    const id = await scheduleDailyCheckIn(preferences.hour, preferences.minute);
    setNotificationPreferences({ paused: false, scheduledIds: id ? [id] : [] });
  };

  const exportData = async () => {
    const state = useReclaimStore.getState();
    await Share.share({
      title: "Reclaim local data export",
      message: JSON.stringify(
        {
          profile: state.profile,
          weeklySwaps: state.weeklySwaps,
          blockingSteps: state.blockingSteps,
          dailyCheckIns: state.dailyCheckIns,
          moneyLessonProgress: state.moneyLessonProgress,
          investmentReadiness: state.investmentReadiness,
          futureCalculatorInput: state.futureCalculatorInput,
        },
        null,
        2
      ),
    });
  };

  const confirmDelete = () => {
    Alert.alert("Delete all local data?", "This clears Reclaim data stored on this device.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          await cancelNotifications(preferences.scheduledIds);
          deleteAllData();
          router.replace("/onboarding");
        },
      },
    ]);
  };

  return (
    <Screen>
      <SectionHeader
        eyebrow="Profile"
        title="Your setup"
        body="Edit the private preferences Reclaim keeps on this device."
      />

      <SectionCard title="Weekly Swap">
        <Button mode="contained" onPress={() => router.push("/swap")}>
          Edit risk window and plan
        </Button>
      </SectionCard>

      <SectionCard title="Daily Anchors">
        <View style={styles.grid}>
          {dailyAnchors.map((anchor) => (
            <ChoiceChip
              key={anchor.id}
              selected={profile.dailyAnchors.includes(anchor.id)}
              disabled={!profile.dailyAnchors.includes(anchor.id) && profile.dailyAnchors.length >= 3}
              onPress={() => toggleAnchor(anchor.id)}
            >
              {anchor.label}
            </ChoiceChip>
          ))}
        </View>
      </SectionCard>

      <SectionCard title="Activity preferences">
        <View style={styles.grid}>
          {activityCategories.map((category) => (
            <ChoiceChip
              key={category.id}
              selected={profile.activityPreferences.includes(category.id)}
              onPress={() => toggleCategory(category.id)}
            >
              {category.label}
            </ChoiceChip>
          ))}
        </View>
      </SectionCard>

      <SectionCard title="Money destinations">
        <View style={styles.grid}>
          {moneyDestinations.slice(0, 4).map((destination) => (
            <ChoiceChip
              key={destination.id}
              selected={profile.moneyDestinations.includes(destination.id)}
              onPress={() => toggleDestination(destination.id)}
            >
              {destination.title}
            </ChoiceChip>
          ))}
        </View>
      </SectionCard>

      <SectionCard title="Accountability contact">
        <TextInput
          mode="outlined"
          label="Name"
          value={profile.accountabilityContact?.name ?? ""}
          onChangeText={(name) =>
            setAccountabilityContact({
              name,
              phone: profile.accountabilityContact?.phone,
              message: profile.accountabilityContact?.message,
            })
          }
        />
        <TextInput
          mode="outlined"
          label="Phone"
          keyboardType="phone-pad"
          value={profile.accountabilityContact?.phone ?? ""}
          onChangeText={(phone) =>
            setAccountabilityContact({
              name: profile.accountabilityContact?.name ?? "",
              phone,
              message: profile.accountabilityContact?.message,
            })
          }
        />
        <TextInput
          mode="outlined"
          label="Prefilled message"
          value={
            profile.accountabilityContact?.message ??
            "I am having a strong urge to gamble right now. Could you check in with me for ten minutes?"
          }
          onChangeText={(message) =>
            setAccountabilityContact({
              name: profile.accountabilityContact?.name ?? "",
              phone: profile.accountabilityContact?.phone,
              message,
            })
          }
        />
      </SectionCard>

      <SectionCard title="Notification preferences">
        <View style={styles.statusRow}>
          <View style={styles.statusText}>
            <Text style={styles.bold}>Daily check-in</Text>
            <Text style={styles.muted}>Maximum one local notification per day.</Text>
          </View>
          <Switch value={preferences.enabled} onValueChange={enableNotifications} />
        </View>
        <View style={styles.grid}>
          {notificationTimes.map((time) => (
            <ChoiceChip
              key={time.label}
              selected={preferences.hour === time.hour && preferences.minute === time.minute}
              onPress={() => setNotificationTime(time.hour, time.minute)}
            >
              {time.label}
            </ChoiceChip>
          ))}
        </View>
        <Divider />
        <View style={styles.statusRow}>
          <View style={styles.statusText}>
            <Text style={styles.bold}>Pause all notifications</Text>
            <Text style={styles.muted}>You can turn them back on anytime.</Text>
          </View>
          <Switch value={preferences.paused} onValueChange={setPaused} />
        </View>
      </SectionCard>

      <SectionCard title="Privacy information">
        <Text style={styles.muted}>
          Reclaim v1 stores your data locally on this device with AsyncStorage. There are no accounts,
          backend calls, Open Banking connections, or external data providers.
        </Text>
      </SectionCard>

      <SectionCard title="Data controls">
        <Button
          mode="outlined"
          icon={({ size, color }) => <Download size={size} color={color} />}
          onPress={exportData}
        >
          Export local data
        </Button>
        <Button
          mode="outlined"
          textColor={colors.danger}
          icon={({ size, color }) => <Trash2 size={size} color={color} />}
          onPress={confirmDelete}
        >
          Delete all local data
        </Button>
      </SectionCard>

      <SectionCard title="Disclaimers">
        <Text style={styles.muted}>
          Reclaim is not an emergency service, therapy, medical treatment, financial advice, an
          investment platform, or a gambling blocker. If you feel at immediate risk, contact emergency
          services or a trusted support service.
        </Text>
      </SectionCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  statusText: {
    flex: 1,
    gap: spacing.xs,
  },
  bold: {
    color: colors.ink,
    fontWeight: "800",
  },
  muted: {
    color: colors.muted,
    lineHeight: 21,
  },
});
