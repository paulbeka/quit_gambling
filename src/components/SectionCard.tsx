import { PropsWithChildren } from "react";
import { StyleSheet, View } from "react-native";
import { Card, Text } from "react-native-paper";

import { colors, spacing } from "@/theme/theme";

type SectionCardProps = PropsWithChildren<{
  title?: string;
  subtitle?: string;
  tone?: "default" | "dark" | "green";
}>;

export function SectionCard({ title, subtitle, tone = "default", children }: SectionCardProps) {
  return (
    <Card
      mode="contained"
      style={[
        styles.card,
        tone === "dark" && styles.dark,
        tone === "green" && styles.green,
      ]}
    >
      <Card.Content style={styles.content}>
        {title ? (
          <View style={styles.header}>
            <Text
              variant="titleMedium"
              style={[styles.title, tone === "dark" && styles.onDark]}
            >
              {title}
            </Text>
            {subtitle ? (
              <Text
                variant="bodyMedium"
                style={[styles.subtitle, tone === "dark" && styles.onDarkMuted]}
              >
                {subtitle}
              </Text>
            ) : null}
          </View>
        ) : null}
        {children}
      </Card.Content>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 8,
    backgroundColor: colors.surface,
    marginBottom: spacing.md,
  },
  dark: {
    backgroundColor: colors.navy,
  },
  green: {
    backgroundColor: colors.sage,
  },
  content: {
    gap: spacing.md,
  },
  header: {
    gap: spacing.xs,
  },
  title: {
    color: colors.ink,
    fontWeight: "700",
  },
  subtitle: {
    color: colors.muted,
    lineHeight: 20,
  },
  onDark: {
    color: colors.surface,
  },
  onDarkMuted: {
    color: "#D5DFDF",
  },
});
