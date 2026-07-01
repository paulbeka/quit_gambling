import { StyleSheet, View } from "react-native";
import { Text } from "react-native-paper";

import { colors, spacing } from "@/theme/theme";

type SectionHeaderProps = {
  eyebrow?: string;
  title: string;
  body?: string;
};

export function SectionHeader({ eyebrow, title, body }: SectionHeaderProps) {
  return (
    <View style={styles.wrap}>
      {eyebrow ? (
        <Text variant="labelLarge" style={styles.eyebrow}>
          {eyebrow}
        </Text>
      ) : null}
      <Text variant="headlineMedium" style={styles.title}>
        {title}
      </Text>
      {body ? (
        <Text variant="bodyLarge" style={styles.body}>
          {body}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  eyebrow: {
    color: colors.greenDark,
    fontWeight: "800",
    textTransform: "uppercase",
  },
  title: {
    color: colors.navy,
    fontWeight: "800",
    letterSpacing: 0,
  },
  body: {
    color: colors.muted,
    lineHeight: 24,
  },
});
