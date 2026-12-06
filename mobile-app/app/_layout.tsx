import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

export default function RootLayout() {
  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="ai-teacher" />
        <Stack.Screen name="voice-teacher" />
        <Stack.Screen name="answer-evaluation" />
        <Stack.Screen name="mock-tests" />
        <Stack.Screen name="mock-test/[id]" />
        <Stack.Screen name="results/[id]" />
        <Stack.Screen name="pyq" />
        <Stack.Screen name="vvi" />
        <Stack.Screen name="mistakes" />
        <Stack.Screen name="revision" />
        <Stack.Screen name="practice/smart" />
        <Stack.Screen name="subject/[id]" />
        <Stack.Screen name="chapter/[id]" />
        <Stack.Screen name="leaderboard" />
        <Stack.Screen name="notifications" />
        <Stack.Screen name="search" />
        <Stack.Screen name="resources" />
        <Stack.Screen name="planner" />
        <Stack.Screen name="subscription" />
        <Stack.Screen name="support" />
        <Stack.Screen name="delete-account" />
        <Stack.Screen name="legal/privacy" />
        <Stack.Screen name="legal/terms" />
        <Stack.Screen name="legal/disclaimer" />
        <Stack.Screen name="legal/about" />
        <Stack.Screen name="legal/contact" />
      </Stack>
    </>
  );
}
