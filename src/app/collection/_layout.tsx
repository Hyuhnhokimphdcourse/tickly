import { Stack } from 'expo-router';

import { useT } from '@/theme';

// keep the list screen under any screen opened directly (onboarding, to-do, measure tab), so Back works
export const unstable_settings = { initialRouteName: 'index' };

export default function CollectionLayout() {
  const t = useT();
  return (
    <Stack screenOptions={{ headerBackTitle: '컬렉션', headerTintColor: t.accent, headerStyle: { backgroundColor: t.bg }, headerTitleStyle: { color: t.ink }, contentStyle: { backgroundColor: t.bg }, headerShadowVisible: false }}>
      <Stack.Screen name="index" options={{ headerShown: false, title: '컬렉션' }} />
      <Stack.Screen name="[id]" options={{ title: '' }} />
      <Stack.Screen name="edit" options={{ title: '시계 정보', presentation: 'modal' }} />
    </Stack>
  );
}
