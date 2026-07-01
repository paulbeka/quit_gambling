import { router, useLocalSearchParams } from "expo-router";
import {
  AlertTriangle,
  CircleDollarSign,
  Clock,
  Coins,
  ExternalLink,
  ShieldCheck,
  Sparkles,
} from "lucide-react-native";
import { useMemo, useState } from "react";
import { Alert, StyleSheet, View } from "react-native";
import { Button, ProgressBar, Text } from "react-native-paper";

import { ChoiceChip } from "@/components/ChoiceChip";
import { EmptyState } from "@/components/EmptyState";
import { Screen } from "@/components/Screen";
import { SectionCard } from "@/components/SectionCard";
import { SectionHeader } from "@/components/SectionHeader";
import { moneyLessons } from "@/data/seed";
import { useReclaimStore } from "@/store/useReclaimStore";
import { colors, spacing } from "@/theme/theme";
import { MoneyLesson } from "@/types/domain";

function LessonIcon({ kind }: { kind: MoneyLesson["screens"][number]["illustration"] }) {
  const props = { color: colors.greenDark, size: 42 };

  switch (kind) {
    case "coins":
      return <Coins {...props} />;
    case "shield":
      return <ShieldCheck {...props} />;
    case "clock":
      return <Clock {...props} />;
    case "spread":
      return <Sparkles {...props} />;
    case "warning":
      return <AlertTriangle {...props} />;
    case "scam":
      return <ExternalLink {...props} />;
    case "buffer":
      return <CircleDollarSign {...props} />;
    default:
      return <ShieldCheck {...props} />;
  }
}

export default function LessonScreen() {
  const { lessonId } = useLocalSearchParams<{ lessonId: string }>();
  const lesson = useMemo(
    () => moneyLessons.find((item) => item.id === lessonId),
    [lessonId]
  );
  const completeLesson = useReclaimStore((state) => state.completeLesson);
  const completed = useReclaimStore((state) =>
    state.moneyLessonProgress.some((item) => item.lessonId === lessonId && item.completed)
  );
  const [screenIndex, setScreenIndex] = useState(0);
  const [answerIndex, setAnswerIndex] = useState<number | null>(null);

  if (!lesson) {
    return (
      <Screen>
        <EmptyState title="Lesson not found" body="This lesson is not available." />
        <Button mode="contained" onPress={() => router.back()}>
          Back
        </Button>
      </Screen>
    );
  }

  const onQuestion = screenIndex >= lesson.screens.length;
  const progress = (screenIndex + 1) / (lesson.screens.length + 1);
  const currentScreen = lesson.screens[screenIndex];
  const isCorrect = answerIndex === lesson.question.correctIndex;

  const finish = () => {
    if (answerIndex === null) {
      return;
    }
    completeLesson(lesson.id);
    router.back();
  };

  return (
    <Screen>
      <SectionHeader eyebrow="Money lesson" title={lesson.title} body={lesson.summary} />
      <ProgressBar progress={Math.min(progress, 1)} color={colors.greenDark} />

      {!onQuestion ? (
        <SectionCard>
          <View style={styles.illustration}>
            <LessonIcon kind={currentScreen.illustration} />
          </View>
          <Text variant="headlineSmall" style={styles.title}>
            {currentScreen.title}
          </Text>
          <Text style={styles.body}>{currentScreen.body}</Text>
        </SectionCard>
      ) : (
        <SectionCard title="Quick check">
          <Text style={styles.question}>{lesson.question.prompt}</Text>
          <View style={styles.cardList}>
            {lesson.question.options.map((option, index) => (
              <ChoiceChip
                key={option}
                selected={answerIndex === index}
                onPress={() => setAnswerIndex(index)}
              >
                {option}
              </ChoiceChip>
            ))}
          </View>
          {answerIndex !== null ? (
            <Text style={[styles.body, isCorrect ? styles.correct : styles.neutral]}>
              {isCorrect
                ? "That is the steadier choice."
                : "Pause and choose the option that protects everyday life first."}
            </Text>
          ) : null}
          {completed ? <Text style={styles.correct}>Completed</Text> : null}
          <Button
            mode="outlined"
            icon={({ size, color }) => <ExternalLink size={size} color={color} />}
            onPress={() => Alert.alert("Trusted education placeholder", lesson.trustedLinkLabel)}
          >
            {lesson.trustedLinkLabel}
          </Button>
        </SectionCard>
      )}

      <View style={styles.actions}>
        <Button
          mode="outlined"
          onPress={() => (screenIndex === 0 ? router.back() : setScreenIndex(screenIndex - 1))}
        >
          Back
        </Button>
        {!onQuestion ? (
          <Button mode="contained" onPress={() => setScreenIndex(screenIndex + 1)}>
            Continue
          </Button>
        ) : (
          <Button mode="contained" disabled={answerIndex === null} onPress={finish}>
            Mark complete
          </Button>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  illustration: {
    width: 88,
    height: 88,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.sage,
  },
  title: {
    color: colors.navy,
    fontWeight: "800",
  },
  body: {
    color: colors.muted,
    lineHeight: 22,
  },
  question: {
    color: colors.ink,
    fontWeight: "800",
    lineHeight: 22,
  },
  cardList: {
    gap: spacing.sm,
  },
  actions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: spacing.sm,
  },
  correct: {
    color: colors.greenDark,
    fontWeight: "800",
  },
  neutral: {
    color: colors.amber,
  },
});
