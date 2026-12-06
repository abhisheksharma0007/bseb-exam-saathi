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
        <Stack.Screen name="mock-tests" />
        <Stack.Screen name="pyq" />
        <Stack.Screen name="mistakes" />
        <Stack.Screen name="support" />
        <Stack.Screen name="delete-account" />
      </Stack>
    </>
  );
}
