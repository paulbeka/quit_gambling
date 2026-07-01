import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { PaperProvider } from "react-native-paper";

import { reclaimTheme } from "@/theme/theme";

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <PaperProvider theme={reclaimTheme}>
        <StatusBar style="dark" />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: reclaimTheme.colors.background },
          }}
        >
          <Stack.Screen name="index" />
          <Stack.Screen name="onboarding" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="swap" options={{ presentation: "modal" }} />
          <Stack.Screen name="money" options={{ presentation: "modal" }} />
          <Stack.Screen name="urge" options={{ presentation: "modal" }} />
          <Stack.Screen name="lesson/[lessonId]" options={{ presentation: "modal" }} />
        </Stack>
      </PaperProvider>
    </SafeAreaProvider>
  );
}
