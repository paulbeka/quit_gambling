import { ExternalLink, ShieldCheck } from "lucide-react-native";
import { Alert, StyleSheet, View } from "react-native";
import { Button, Divider, List, Switch, Text } from "react-native-paper";

import { ChoiceChip } from "@/components/ChoiceChip";
import { Screen } from "@/components/Screen";
import { SectionCard } from "@/components/SectionCard";
import { SectionHeader } from "@/components/SectionHeader";
import { banks, blockers } from "@/data/seed";
import { useReclaimStore } from "@/store/useReclaimStore";
import { colors, spacing } from "@/theme/theme";

export default function BlockScreen() {
  const blockingSteps = useReclaimStore((state) => state.blockingSteps);
  const updateBlockingStep = useReclaimStore((state) => state.updateBlockingStep);
  const preferredBank = useReclaimStore((state) => state.profile.preferredBank);
  const setPreferredBank = useReclaimStore((state) => state.setPreferredBank);

  return (
    <Screen>
      <SectionHeader
        eyebrow="Block"
        title="Practical barriers"
        body="Reclaim does not block gambling directly. It helps you put practical barriers in place and create a plan for the time and money gambling used to take."
      />

      <SectionCard tone="green">
        <View style={styles.iconRow}>
          <ShieldCheck color={colors.greenDark} size={24} />
          <Text style={styles.statement}>
            Practical barriers work best together. One block can create time and distance.
          </Text>
        </View>
      </SectionCard>

      {blockingSteps.map((step) => (
        <SectionCard key={step.id} title={step.title} subtitle={step.explanation}>
          <View style={styles.statusRow}>
            <View style={styles.statusText}>
              <Text variant="labelLarge" style={styles.label}>
                Status
              </Text>
              <Text style={styles.muted}>{step.status === "done" ? "Done" : "Not yet"}</Text>
            </View>
            <Switch
              value={step.status === "done"}
              onValueChange={(done) => updateBlockingStep(step.id, done ? "done" : "not_yet")}
            />
          </View>
          <Divider />
          <Text style={styles.label}>What it can help with</Text>
          <Text style={styles.muted}>{step.helpsWith}</Text>
          <Text style={styles.label}>What it may not cover</Text>
          <Text style={styles.muted}>{step.limitations}</Text>
          <Text style={styles.label}>Estimated setup time</Text>
          <Text style={styles.muted}>{step.estimatedSetupTime}</Text>
          <List.Accordion
            title="Guidance"
            titleStyle={styles.accordionTitle}
            style={styles.accordion}
          >
            {step.guidance.map((item) => (
              <List.Item key={item} title={item} titleNumberOfLines={3} />
            ))}
          </List.Accordion>
          <Button
            mode="outlined"
            icon={({ size, color }) => <ExternalLink size={size} color={color} />}
            onPress={() => Alert.alert("External link placeholder", step.externalLinkLabel)}
          >
            {step.externalLinkLabel}
          </Button>
        </SectionCard>
      ))}

      <SectionCard title="Bank gambling-payment block" subtitle="Select your UK bank for generic guidance.">
        <View style={styles.grid}>
          {banks.map((bank) => (
            <ChoiceChip
              key={bank}
              selected={preferredBank === bank}
              onPress={() => setPreferredBank(bank)}
            >
              {bank}
            </ChoiceChip>
          ))}
        </View>
        <Text style={styles.muted}>
          Open your banking app and look for gambling controls, card controls, merchant blocks, or
          spending controls. Bank-specific links can be added later.
        </Text>
      </SectionCard>

      <SectionCard title="Gambling-site/app blocker" subtitle="Blockers can add friction, but no tool is perfect.">
        <View style={styles.grid}>
          {blockers.map((blocker) => (
            <ChoiceChip key={blocker}>{blocker}</ChoiceChip>
          ))}
        </View>
        <Text style={styles.muted}>
          Use blockers alongside your Weekly Swap, bank controls, and support from someone you trust.
        </Text>
      </SectionCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  iconRow: {
    flexDirection: "row",
    gap: spacing.md,
    alignItems: "center",
  },
  statement: {
    flex: 1,
    color: colors.ink,
    lineHeight: 22,
    fontWeight: "700",
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  statusText: {
    gap: spacing.xs,
  },
  label: {
    color: colors.ink,
    fontWeight: "800",
  },
  muted: {
    color: colors.muted,
    lineHeight: 21,
  },
  accordion: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: 8,
  },
  accordionTitle: {
    color: colors.ink,
    fontWeight: "800",
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
});
