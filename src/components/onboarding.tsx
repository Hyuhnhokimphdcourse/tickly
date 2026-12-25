import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Line, Path, Rect } from 'react-native-svg';

import { Icon } from '@/components/icons';
import { InstallCard } from '@/components/install-card';
import { Button, Row, T } from '@/components/ui';
import { patchSettings } from '@/lib/store';
import { F, S, useT } from '@/theme';

const icon = require('../../assets/brand/icon-512.png');

/** Phone standing on a watch that lies dial-up: the placement that picks up the ticks best. */
function Placement() {
  const t = useT();
  return (
    <Svg width={220} height={150} viewBox="0 0 220 150">
      <Rect x={20} y={128} width={180} height={2} rx={1} fill={t.line} />
      {/* watch lying flat */}
      <Rect x={62} y={112} width={96} height={16} rx={8} fill={t.surface2} stroke={t.muted} strokeWidth={1.6} />
      <Rect x={44} y={116} width={22} height={8} rx={3} fill={t.line} />
      <Rect x={154} y={116} width={22} height={8} rx={3} fill={t.line} />
      {/* phone standing, bottom edge on the crystal */}
      <Rect x={92} y={14} width={36} height={98} rx={7} fill={t.surface} stroke={t.ink} strokeWidth={1.8} />
      <Line x1={104} y1={106} x2={116} y2={106} stroke={t.ruby} strokeWidth={2.4} strokeLinecap="round" />
      {/* sound */}
      <Path d="M80 98 q-8 -8 0 -16 M72 104 q-14 -14 0 -28" stroke={t.accent} strokeWidth={1.6} fill="none" strokeLinecap="round" />
      <Path d="M140 98 q8 -8 0 -16 M148 104 q14 -14 0 -28" stroke={t.accent} strokeWidth={1.6} fill="none" strokeLinecap="round" />
      <Circle cx={110} cy={120} r={2.2} fill={t.ruby} />
    </Svg>
  );
}

const PAGES = [
  {
    title: '시계 소리로 재는 정확도',
    body: '휴대폰 마이크가 틱 소리를 듣고 일오차, 비트에러, 진폭을 계산합니다. 측정할 때마다 시계별로 기록되어, 오버홀이 필요한 때를 알 수 있습니다.',
  },
  {
    title: '이렇게 대고 재세요',
    body: '태엽을 감은 시계를 문자판이 위로 오게 눕히고, 휴대폰을 세워 아래쪽 마이크를 유리에 붙입니다. 조용한 방에서 30–60초면 됩니다.',
  },
  {
    title: '기록은 이 기기에',
    body: '계정이 없고, 기록은 이 기기에만 저장됩니다. 원하면 내 구글 드라이브에 백업하거나 파일로 내보낼 수 있습니다. 소리는 기기 안에서만 분석하고 저장하지 않습니다.',
  },
];

export function Onboarding() {
  const t = useT();
  const [i, setI] = useState(0);
  const done = (to?: '/collection/edit' | '/') => {
    patchSettings({ onboarded: true });
    if (to) router.push(to);
  };
  const last = i === PAGES.length;
  return (
    <SafeAreaView style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: t.bg, zIndex: 50 }}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, padding: S.xl, gap: S.xl, maxWidth: 560, width: '100%', alignSelf: 'center' }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <Row gap={S.sm}>
            <Image source={icon} style={{ width: 30, height: 30, borderRadius: 7 }} />
            <T style={{ fontFamily: F.numSemi, fontSize: 22, letterSpacing: 0.4 }}>Tickly</T>
          </Row>
          {!last ? (
            <Pressable accessibilityRole="button" onPress={() => done()} hitSlop={10}>
              <T k="small" color={t.accent} style={{ fontWeight: '600' }}>건너뛰기</T>
            </Pressable>
          ) : null}
        </Row>

        <View style={{ flex: 1, justifyContent: 'center', gap: S.lg, minHeight: 360 }}>
          <View style={{ height: 150, alignItems: 'center', justifyContent: 'center' }}>
            {i === 0 ? <Image source={icon} style={{ width: 120, height: 120, borderRadius: 27 }} /> : null}
            {i === 1 ? <Placement /> : null}
            {i >= 2 ? (
              <View style={{ width: 112, height: 112, borderRadius: 56, backgroundColor: t.surface, borderWidth: 1, borderColor: t.line, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name={i === 2 ? 'journal' : 'watch'} size={52} color={t.accent} strokeWidth={1.4} />
              </View>
            ) : null}
          </View>
          {last ? (
            <>
              <T k="h1">시작하기</T>
              <T k="body" color={t.muted}>먼저 시계를 등록하면 진동수와 리프트각이 채워져 측정이 더 정확해집니다. 등록 없이 바로 재도 됩니다.</T>
              <InstallCard compact />
            </>
          ) : (
            <>
              <T k="h1">{PAGES[i].title}</T>
              <T k="body" color={t.muted} style={{ fontSize: 16, lineHeight: 25 }}>{PAGES[i].body}</T>
            </>
          )}
        </View>

        <View style={{ gap: S.md }}>
          <Row gap={6} style={{ justifyContent: 'center' }}>
            {[0, 1, 2, 3].map(k => (
              <View key={k} style={{ width: k === i ? 18 : 6, height: 6, borderRadius: 3, backgroundColor: k === i ? t.accent : t.line }} />
            ))}
          </Row>
          {last ? (
            <>
              <Button kind="primary" icon="plus" title="시계 등록" onPress={() => done('/collection/edit')} />
              <Button title="바로 측정" onPress={() => done('/')} />
            </>
          ) : (
            <Button kind="primary" title="다음" onPress={() => setI(i + 1)} />
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
