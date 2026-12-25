import { Stack } from 'expo-router';

import { useT } from '@/theme';

// keep the list screen under any screen opened directly (onboarding, to-do, measure tab), so Back works
export const unstable_settings = { initialRouteName: 'index' };

export default function PrecisionLayout() {
  const t = useT();
  return (
    <Stack screenOptions={{ headerBackTitle: '정밀 로그', headerTintColor: t.accent, headerStyle: { backgroundColor: t.bg }, headerTitleStyle: { color: t.ink }, contentStyle: { backgroundColor: t.bg }, headerShadowVisible: false }}>
      <Stack.Screen name="index" options={{ headerShown: false, title: '정밀 로그' }} />
      <Stack.Screen name="[id]" options={{ title: '정밀 로그' }} />
    </Stack>
  );
}
