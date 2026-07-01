import { router } from "expo-router";
import { HeartPulse } from "lucide-react-native";
import { StyleSheet, View } from "react-native";
import { Button } from "react-native-paper";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { colors } from "@/theme/theme";

export function FloatingUrgeButton() {
  const insets = useSafeAreaInsets();

  return (
    <View pointerEvents="box-none" style={[styles.wrap, { bottom: insets.bottom + 78 }]}>
      <Button
        mode="contained"
        icon={({ size, color }) => <HeartPulse size={size} color={color} />}
        buttonColor={colors.navy}
        textColor={colors.surface}
        contentStyle={styles.content}
        style={styles.button}
        onPress={() => router.push("/urge")}
      >
        I feel like gambling
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: "absolute",
    left: 16,
    right: 16,
    alignItems: "center",
  },
  button: {
    borderRadius: 8,
    shadowColor: colors.navyDeep,
    shadowOpacity: 0.16,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
  },
  content: {
    height: 48,
    paddingHorizontal: 12,
  },
});
