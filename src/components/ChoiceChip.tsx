import { PropsWithChildren } from "react";
import { Pressable, StyleSheet } from "react-native";
import { Text } from "react-native-paper";

import { colors, spacing } from "@/theme/theme";

type ChoiceChipProps = PropsWithChildren<{
  selected?: boolean;
  disabled?: boolean;
  onPress?: () => void;
}>;

export function ChoiceChip({ children, selected, disabled, onPress }: ChoiceChipProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        selected && styles.selected,
        disabled && styles.disabled,
        pressed && !disabled && styles.pressed,
      ]}
    >
      <Text style={[styles.label, selected && styles.selectedLabel]}>{children}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: 44,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  selected: {
    borderColor: colors.greenDark,
    backgroundColor: colors.sage,
  },
  disabled: {
    opacity: 0.45,
  },
  pressed: {
    opacity: 0.82,
  },
  label: {
    color: colors.ink,
    textAlign: "center",
    fontWeight: "600",
  },
  selectedLabel: {
    color: colors.greenDark,
  },
});
