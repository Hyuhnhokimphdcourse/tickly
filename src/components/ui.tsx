import { Image } from 'expo-image';
import type { ReactNode } from 'react';
import {
  Pressable, ScrollView, StyleSheet, Text, TextInput, View,
  type StyleProp, type TextInputProps, type TextStyle, type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Icon, type IconName } from '@/components/icons';
import type { Level } from '@/lib/diagnose';
import { F, R, S, useT } from '@/theme';

export function Screen({ children, scroll = true, padded = true }: { children: ReactNode; scroll?: boolean; padded?: boolean }) {
  const t = useT();
  const inner = <View style={[styles.inner, padded && styles.padded]}>{children}</View>;
  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: t.bg }}>
      {scroll ? (
        <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={{ paddingBottom: 132 }} keyboardShouldPersistTaps="handled">
          {inner}
        </ScrollView>
      ) : inner}
    </SafeAreaView>
  );
}

/** Large screen title with an optional action on the right. */
export function Header({ title, sub, right }: { title: string; sub?: string; right?: ReactNode }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: S.md, paddingTop: S.sm }}>
      <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
        <T k="h1">{title}</T>
        {sub ? <T k="small">{sub}</T> : null}
      </View>
      {right}
    </View>
  );
}

type TxtKind = 'h1' | 'h2' | 'h3' | 'body' | 'small' | 'label' | 'num' | 'bignum';
export function T({ k = 'body', style, children, color, numberOfLines, selectable }: {
  k?: TxtKind; style?: StyleProp<TextStyle>; children: ReactNode; color?: string; numberOfLines?: number; selectable?: boolean;
}) {
  const t = useT();
  const kinds: Record<TxtKind, TextStyle> = {
    h1: { fontSize: 32, lineHeight: 38, fontWeight: '800', letterSpacing: -0.8, color: t.ink },
    h2: { fontSize: 21, lineHeight: 27, fontWeight: '700', letterSpacing: -0.3, color: t.ink },
    h3: { fontSize: 16, lineHeight: 22, fontWeight: '700', color: t.ink },
    body: { fontSize: 15, lineHeight: 22, color: t.ink },
    small: { fontSize: 13, lineHeight: 19, color: t.muted },
    label: { fontSize: 14, lineHeight: 19, fontWeight: '600', color: t.muted },
    num: { fontSize: 17, fontFamily: F.num, fontVariant: ['tabular-nums'], color: t.ink },
    bignum: { fontSize: 88, lineHeight: 92, fontFamily: F.numSemi, fontVariant: ['tabular-nums'], letterSpacing: -1.5, color: t.ink },
  };
  const base = kinds[k];
  return (
    <Text selectable={selectable} numberOfLines={numberOfLines} accessibilityRole={k === 'h1' || k === 'h2' ? 'header' : undefined} lineBreakStrategyIOS="hangul-word"
      style={[base, color ? { color } : null, style]}>
      {children}
    </Text>
  );
}

export function Card({ children, style, onPress }: { children: ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void }) {
  const t = useT();
  const s = [{ backgroundColor: t.surface, borderRadius: R.lg, padding: S.lg, borderWidth: StyleSheet.hairlineWidth, borderColor: t.line }, style];
  if (onPress) return <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [s, pressed && { backgroundColor: t.surface2 }]}>{children}</Pressable>;
  return <View style={s}>{children}</View>;
}

/** Grouped list (iOS-style inset group); children are ListRow or anything with its own padding. */
export function Group({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const t = useT();
  return (
    <View style={[{ backgroundColor: t.surface, borderRadius: R.lg, borderWidth: StyleSheet.hairlineWidth, borderColor: t.line, overflow: 'hidden' }, style]}>
      {children}
    </View>
  );
}

export function ListRow({ title, sub, right, left, onPress, first, chevron = !!onPress, danger, subLines = 2 }: {
  title: ReactNode; sub?: ReactNode; right?: ReactNode; left?: ReactNode; onPress?: () => void; first?: boolean; chevron?: boolean; danger?: boolean; subLines?: number;
}) {
  const t = useT();
  const body = (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: S.md, paddingVertical: 12, paddingHorizontal: S.lg, minHeight: 50 }}>
      {left}
      <View style={{ flex: 1, minWidth: 0, gap: 1 }}>
        {typeof title === 'string' ? <T numberOfLines={2} color={danger ? t.bad : undefined}>{title}</T> : title}
        {sub == null ? null : typeof sub === 'string' ? <T k="small" numberOfLines={subLines}>{sub}</T> : sub}
      </View>
      {typeof right === 'string' ? <T k="num" color={t.muted} style={{ textAlign: 'right', flexShrink: 1 }}>{right}</T> : right}
      {chevron ? <Icon name="chevron" size={16} color={t.faint} /> : null}
    </View>
  );
  const sep = first ? null : <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: t.line, marginLeft: S.lg }} />;
  return (
    <>
      {sep}
      {onPress ? (
        <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => (pressed ? { backgroundColor: t.surface2 } : null)}>{body}</Pressable>
      ) : body}
    </>
  );
}

export function Row({ children, gap = S.sm, style, wrap }: { children: ReactNode; gap?: number; style?: StyleProp<ViewStyle>; wrap?: boolean }) {
  return <View style={[{ flexDirection: 'row', alignItems: 'center', gap }, wrap && { flexWrap: 'wrap' }, style]}>{children}</View>;
}

export function Section({ title, right, children }: { title: string; right?: ReactNode; children: ReactNode }) {
  return (
    <View style={{ gap: S.sm }}>
      <Row style={{ justifyContent: 'space-between', paddingHorizontal: 4, minHeight: 22 }}>
        <T k="label">{title}</T>
        {right}
      </Row>
      {children}
    </View>
  );
}

export function levelColors(level: Level, t: ReturnType<typeof useT>) {
  return {
    good: { fg: t.good, bg: t.goodSoft },
    warn: { fg: t.warn, bg: t.warnSoft },
    bad: { fg: t.bad, bg: t.badSoft },
    none: { fg: t.muted, bg: t.surface2 },
  }[level];
}

export function Pill({ children, level = 'none', accent }: { children: ReactNode; level?: Level; accent?: boolean }) {
  const t = useT();
  const c = accent ? { fg: t.brass, bg: t.brassSoft } : levelColors(level, t);
  return (
    <View style={{ backgroundColor: c.bg, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3, alignSelf: 'flex-start' }}>
      <Text style={{ color: c.fg, fontSize: 12, fontWeight: '700' }}>{children}</Text>
    </View>
  );
}

export function Button({ title, onPress, kind = 'default', disabled, style, icon }: {
  title: string; onPress?: () => void; kind?: 'default' | 'primary' | 'danger' | 'ghost'; disabled?: boolean; style?: StyleProp<ViewStyle>; icon?: IconName;
}) {
  const t = useT();
  const bg = kind === 'primary' ? t.accent : kind === 'danger' ? t.badSoft : kind === 'ghost' ? 'transparent' : t.surface;
  const fg = kind === 'primary' ? t.onAccent : kind === 'danger' ? t.bad : t.accent;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [{
        backgroundColor: bg, borderRadius: R.md, paddingVertical: 12, paddingHorizontal: kind === 'ghost' ? 8 : 16, alignItems: 'center', justifyContent: 'center',
        flexDirection: 'row', gap: 7, opacity: disabled ? 0.4 : pressed ? 0.75 : 1,
        borderWidth: kind === 'default' ? StyleSheet.hairlineWidth : 0, borderColor: t.line,
      }, style]}>
      {icon ? <Icon name={icon} size={18} color={fg} /> : null}
      <Text style={{ color: fg, fontWeight: '700', fontSize: 15 }}>{title}</Text>
    </Pressable>
  );
}

export function IconButton({ icon, label, onPress, color, active }: { icon: IconName; label: string; onPress: () => void; color?: string; active?: boolean }) {
  const t = useT();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} hitSlop={8} onPress={onPress}
      style={({ pressed }) => ({ width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', backgroundColor: active ? t.badSoft : pressed ? t.surface2 : 'transparent' })}>
      <Icon name={icon} size={20} color={color ?? t.muted} />
    </Pressable>
  );
}

export function Chip({ label, selected, onPress, icon }: { label: string; selected?: boolean; onPress?: () => void; icon?: IconName }) {
  const t = useT();
  return (
    <Pressable accessibilityRole="button" onPress={onPress} accessibilityState={{ selected }} style={({ pressed }) => ({
      flexDirection: 'row', alignItems: 'center', gap: 5,
      paddingHorizontal: 13, paddingVertical: 8, borderRadius: 999,
      backgroundColor: selected ? t.accentSoft : t.surface, borderWidth: selected ? 1 : StyleSheet.hairlineWidth, borderColor: selected ? t.accent : t.line,
      opacity: pressed ? 0.75 : 1,
    })}>
      {icon ? <Icon name={icon} size={14} color={selected ? t.accent : t.good} strokeWidth={2.2} /> : null}
      <Text style={{ color: selected ? t.accent : t.ink, fontSize: 14, fontWeight: selected ? '700' : '500' }}>{label}</Text>
    </Pressable>
  );
}

export function Field({ label, style, ...p }: TextInputProps & { label: string; style?: StyleProp<ViewStyle> }) {
  const t = useT();
  return (
    <View style={[{ gap: 5, flex: 1, minWidth: 0 }, style]}>
      <T k="small" style={{ fontSize: 12, fontWeight: '600' }}>{label}</T>
      <TextInput
        placeholderTextColor={t.faint}
        accessibilityLabel={label}
        {...p}
        style={[{ backgroundColor: t.surface2, borderWidth: StyleSheet.hairlineWidth, borderColor: t.line, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 11, color: t.ink, fontSize: 15 }, p.multiline && { minHeight: 88, textAlignVertical: 'top' }]}
      />
    </View>
  );
}

export function Stat({ label, value, unit, color }: { label: string; value: string; unit?: string; color?: string }) {
  const t = useT();
  return (
    <View style={{ flex: 1, minWidth: 0, gap: 1 }}>
      <T k="small" style={{ fontSize: 12 }}>{label}</T>
      <Row gap={3} style={{ alignItems: 'baseline' }}>
        <Text style={{ fontFamily: F.numSemi, fontVariant: ['tabular-nums'], fontSize: 28, lineHeight: 32, color: color ?? t.ink }}>{value}</Text>
        {unit ? <T k="small">{unit}</T> : null}
      </Row>
    </View>
  );
}

export function Divider() {
  const t = useT();
  return <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: t.line }} />;
}

export function WatchThumb({ uri, size = 56, fill }: { uri: string | null; size?: number; fill?: boolean }) {
  const t = useT();
  const box: ViewStyle = fill ? { width: '100%', height: '100%' } : { width: size, height: size, borderRadius: size / 2 };
  return (
    <View style={[box, { overflow: 'hidden', backgroundColor: t.surface2, alignItems: 'center', justifyContent: 'center', borderWidth: fill ? 0 : StyleSheet.hairlineWidth, borderColor: t.line }]}>
      {uri ? <Image source={{ uri }} style={{ width: '100%', height: '100%' }} contentFit="cover" /> : <Icon name="watch" size={fill ? 44 : size * 0.48} color={t.faint} strokeWidth={1.4} />}
    </View>
  );
}

export function Empty({ title, body, action, icon = 'watch' }: { title: string; body: string; action?: ReactNode; icon?: IconName }) {
  const t = useT();
  return (
    <View style={{ alignItems: 'flex-start', paddingVertical: S.xl, paddingHorizontal: 4, gap: S.md }}>
      <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: t.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: t.line, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name={icon} size={26} color={t.accent} />
      </View>
      <T k="h2">{title}</T>
      <T k="small" style={{ maxWidth: 460 }}>{body}</T>
      {action}
    </View>
  );
}

const styles = StyleSheet.create({
  inner: { gap: S.xl, width: '100%', maxWidth: 640, alignSelf: 'center' },
  padded: { paddingHorizontal: S.lg, paddingTop: S.md },
});
