import { Stack } from 'expo-router';

import { useT } from '@/theme';

export const unstable_settings = { initialRouteName: 'index' };

export default function ProfileLayout() {
  const t = useT();
  return (
    <Stack screenOptions={{ headerBackTitle: '기록', headerTintColor: t.accent, headerStyle: { backgroundColor: t.bg }, headerTitleStyle: { color: t.ink }, contentStyle: { backgroundColor: t.bg }, headerShadowVisible: false }}>
      <Stack.Screen name="index" options={{ headerShown: false, title: '기록' }} />
      <Stack.Screen name="settings" options={{ title: '설정' }} />
    </Stack>
  );
}
