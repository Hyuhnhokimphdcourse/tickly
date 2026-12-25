import { Tabs, TabList, TabSlot, TabTrigger, type TabTriggerSlotProps } from 'expo-router/ui';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, type IconName } from '@/components/icons';
import { useT } from '@/theme';

function TabButton({ icon, label, isFocused, onPress }: TabTriggerSlotProps & { icon: IconName; label: string }) {
  const t = useT();
  const c = isFocused ? t.accent : t.faint;
  return (
    <Pressable onPress={onPress} accessibilityRole="tab" accessibilityLabel={label} accessibilityState={{ selected: isFocused }}
      style={{ flex: 1, alignItems: 'center', paddingTop: 8, paddingBottom: 6, gap: 3 }}>
      <Icon name={icon} size={24} color={c} strokeWidth={isFocused ? 2 : 1.6} />
      <Text style={{ color: c, fontWeight: isFocused ? '700' : '500', fontSize: 11 }}>{label}</Text>
    </Pressable>
  );
}

export default function AppTabs() {
  const t = useT();
  const insets = useSafeAreaInsets();
  return (
    <Tabs>
      <TabSlot style={{ height: '100%' }} />
      <TabList asChild>
        <View style={{
          position: 'absolute', bottom: 0, left: 0, right: 0, flexDirection: 'row', backgroundColor: t.surface,
          borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: t.line, paddingBottom: Math.max(insets.bottom, 4),
        }}>
          <TabTrigger name="index" href="/" asChild><TabButton icon="measure" label="측정" /></TabTrigger>
          <TabTrigger name="collection" href="/collection" asChild><TabButton icon="watch" label="컬렉션" /></TabTrigger>
          <TabTrigger name="precision" href="/precision" asChild><TabButton icon="log" label="정밀 로그" /></TabTrigger>
          <TabTrigger name="profile" href="/profile" asChild><TabButton icon="journal" label="기록" /></TabTrigger>
        </View>
      </TabList>
    </Tabs>
  );
}
