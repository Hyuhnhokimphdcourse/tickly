// per-weight entry points, so only the three faces in use are bundled
import { BarlowCondensed_500Medium } from '@expo-google-fonts/barlow-condensed/500Medium';
import { BarlowCondensed_600SemiBold } from '@expo-google-fonts/barlow-condensed/600SemiBold';
import { BarlowCondensed_700Bold } from '@expo-google-fonts/barlow-condensed/700Bold';
import { useFonts } from 'expo-font';
import { DarkTheme, DefaultTheme, ThemeProvider, type ErrorBoundaryProps } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { useColorScheme, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import AppTabs from '@/components/app-tabs';
import { Onboarding } from '@/components/onboarding';
import { Button, T } from '@/components/ui';
import { initSync } from '@/lib/cloud/sync';
import { initPwa } from '@/lib/pwa';
import { loadStore, useStore } from '@/lib/store';
import { S, useT } from '@/theme';

void SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const scheme = useColorScheme();
  const t = useT();
  const { data, loaded } = useStore();
  const [fontsLoaded, fontError] = useFonts({ BarlowCondensed_500Medium, BarlowCondensed_600SemiBold, BarlowCondensed_700Bold });
  const ready = loaded && (fontsLoaded || !!fontError);
  useEffect(() => { void loadStore(); initPwa(); }, []);
  useEffect(() => {
    if (!ready) return;
    void SplashScreen.hideAsync().catch(() => {});
    initSync();
  }, [ready]);
  const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
  const navTheme = { ...base, colors: { ...base.colors, background: t.bg, card: t.surface, primary: t.accent, text: t.ink, border: t.line } };
  if (!ready) return <View style={{ flex: 1, backgroundColor: t.bg }} />;
  // new users see the introduction once; existing collections skip it unless replayed from settings
  const firstRun = data.settings.onboarded === false || (data.settings.onboarded == null && data.watches.length === 0);
  return (
    <ThemeProvider value={navTheme}>
      <AppTabs />
      {firstRun ? <Onboarding /> : null}
    </ThemeProvider>
  );
}

/** Shown instead of a screen that crashed while rendering; the stored data is untouched. */
export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  const t = useT();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }}>
      <View style={{ flex: 1, justifyContent: 'center', padding: S.xl, gap: S.md, maxWidth: 560, width: '100%', alignSelf: 'center' }}>
        <T k="h2">이 화면을 열지 못했습니다</T>
        <T k="small">기록은 이 기기에 그대로 남아 있습니다. 다시 시도해도 같으면 아래 내용을 알려 주세요.</T>
        <T k="small" selectable style={{ fontSize: 12 }}>{error.message}</T>
        <Button kind="primary" title="다시 시도" onPress={() => void retry()} />
      </View>
    </SafeAreaView>
  );
}
