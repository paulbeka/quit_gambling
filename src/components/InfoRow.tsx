import { StyleSheet, View } from "react-native";
import { Text } from "react-native-paper";

import { colors, spacing } from "@/theme/theme";

type InfoRowProps = {
  label: string;
  value: string;
  detail?: string;
  inverse?: boolean;
};

export function InfoRow({ label, value, detail, inverse }: InfoRowProps) {
  return (
    <View style={styles.row}>
      <Text variant="labelMedium" style={[styles.label, inverse && styles.inverseLabel]}>
        {label}
      </Text>
      <Text variant="bodyLarge" style={[styles.value, inverse && styles.inverseValue]}>
        {value}
      </Text>
      {detail ? (
        <Text variant="bodyMedium" style={[styles.detail, inverse && styles.inverseDetail]}>
          {detail}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    gap: spacing.xs,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  label: {
    color: colors.muted,
    fontWeight: "700",
    textTransform: "uppercase",
  },
  value: {
    color: colors.ink,
    fontWeight: "700",
  },
  detail: {
    color: colors.muted,
    lineHeight: 20,
  },
  inverseLabel: {
    color: "#BFD0D0",
  },
  inverseValue: {
    color: colors.surface,
  },
  inverseDetail: {
    color: "#D5DFDF",
  },
});
