import { Redirect } from "expo-router";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { Text } from "react-native-paper";

import { colors, spacing } from "@/theme/theme";
import { useReclaimStore } from "@/store/useReclaimStore";

export default function Index() {
  const hasHydrated = useReclaimStore((state) => state.hasHydrated);
  const onboardingCompleted = useReclaimStore((state) => state.profile.onboardingCompleted);

  if (!hasHydrated) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={colors.greenDark} />
        <Text style={styles.loadingText}>Opening Reclaim</Text>
      </View>
    );
  }

  return <Redirect href={onboardingCompleted ? "/(tabs)/home" : "/onboarding"} />;
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.md,
    backgroundColor: colors.offWhite,
  },
  loadingText: {
    color: colors.muted,
  },
});
