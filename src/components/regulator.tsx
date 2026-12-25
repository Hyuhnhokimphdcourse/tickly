import { useState } from 'react';
import { Pressable, Text, View, type LayoutChangeEvent } from 'react-native';
import Svg, { Circle, G, Line, Path, Polygon, Rect, Text as SvgText } from 'react-native-svg';

import { F, useT } from '@/theme';

/**
 * Rate scale drawn like the regulator index on a balance cock: a shallow arc from − (slow) to
 * + (fast) with the measured rate as a ruby pointer and the maker's tolerance as a band.
 */
export function RegulatorScale({ rate, spec }: { rate: number | null; spec: { lo: number; hi: number } | null }) {
  const t = useT();
  const [w, setW] = useState(320);
  const onLayout = (e: LayoutChangeEvent) => { const nw = Math.round(e.nativeEvent.layout.width); if (nw > 0 && nw !== w) setW(nw); };
  const need = Math.max(Math.abs(rate ?? 0), spec ? Math.max(Math.abs(spec.lo), Math.abs(spec.hi)) : 0);
  const M = need <= 55 ? 60 : need <= 110 ? 120 : need <= 290 ? 300 : 600;
  const SPAN = (52 * Math.PI) / 180; // half-angle of the arc
  // radius from the width, so the whole arc (and its end labels) fits
  const R = Math.max(110, (w / 2 - 30) / Math.sin(SPAN));
  const cx = w / 2, cy = 26 + R;
  const ang = (v: number) => (Math.max(-M, Math.min(M, v)) / M) * SPAN;
  const P = (v: number, r = R) => ({ x: cx + r * Math.sin(ang(v)), y: cy - r * Math.cos(ang(v)) });
  const arc = (a: number, b: number, r = R) => {
    const p0 = P(a, r), p1 = P(b, r);
    return `M ${p0.x} ${p0.y} A ${r} ${r} 0 0 1 ${p1.x} ${p1.y}`;
  };
  const yBottom = cy - R * Math.cos(SPAN);
  const h = Math.round(yBottom + 44);
  const minor = M / 12, major = M / 4;
  const ticks: number[] = [];
  for (let v = -M; v <= M + 1e-9; v += minor) ticks.push(+v.toFixed(6));
  const p = rate == null ? null : P(rate, R + 2);
  const out = rate != null && Math.abs(rate) > M;
  return (
    <View onLayout={onLayout} style={{ alignSelf: 'stretch' }} accessibilityRole="image" accessibilityLabel={rate == null ? '일오차 눈금' : `일오차 ${rate.toFixed(1)}초`}>
      <Svg width={w} height={h}>
        <Path d={arc(-M, M)} stroke={t.line} strokeWidth={2} fill="none" />
        {spec ? <Path d={arc(spec.lo, spec.hi, R - 7)} stroke={t.good} strokeOpacity={0.35} strokeWidth={10} fill="none" strokeLinecap="butt" /> : null}
        {ticks.map(v => {
          const isMajor = Math.abs(v / major - Math.round(v / major)) < 1e-6;
          const a = P(v, R), b = P(v, R - (isMajor ? 14 : 7));
          return <Line key={v} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={v === 0 ? t.ink : t.muted} strokeWidth={isMajor ? 1.6 : 1} />;
        })}
        {ticks.filter(v => Math.abs(v / major - Math.round(v / major)) < 1e-6).map(v => {
          const q = P(v, R - 28);
          return (
            <SvgText key={`l${v}`} x={q.x} y={q.y + 4} fill={v === 0 ? t.ink : t.muted} fontSize={12} fontFamily={F.num} textAnchor="middle">
              {v === 0 ? '0' : `${v > 0 ? '+' : '−'}${Math.abs(v)}`}
            </SvgText>
          );
        })}
        <SvgText x={8} y={h - 4} fill={t.faint} fontSize={11} textAnchor="start">느림</SvgText>
        <SvgText x={w - 8} y={h - 4} fill={t.faint} fontSize={11} textAnchor="end">빠름</SvgText>
        {p ? (
          <G>
            <Line x1={P(rate!, R - 18).x} y1={P(rate!, R - 18).y} x2={P(rate!, R + 3).x} y2={P(rate!, R + 3).y} stroke={t.ruby} strokeWidth={2.4} strokeLinecap="round" />
            <Polygon
              points={(() => {
                const a = ang(rate!), tip = P(rate!, R + 4), base = P(rate!, R + 16);
                const nx = Math.cos(a) * 6, ny = Math.sin(a) * 6;
                return `${tip.x},${tip.y} ${base.x - nx},${base.y - ny} ${base.x + nx},${base.y + ny}`;
              })()}
              fill={out ? t.warn : t.ruby}
            />
          </G>
        ) : null}
      </Svg>
    </View>
  );
}

/** Start control drawn as a winding crown: knurled rim, solid centre. */
export function CrownButton({ label, sub, onPress, size = 128 }: { label: string; sub?: string; onPress: () => void; size?: number }) {
  const t = useT();
  const teeth = 44;
  const r = size / 2;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress}
      style={({ pressed }) => ({ alignSelf: 'center', width: size, height: size, transform: [{ scale: pressed ? 0.97 : 1 }] })}>
      <Svg width={size} height={size} style={{ position: 'absolute' }}>
        {Array.from({ length: teeth }, (_, i) => {
          const a = (i / teeth) * 360;
          return <Rect key={i} x={r - 2.2} y={1} width={4.4} height={9} rx={1.6} fill={t.accent} transform={`rotate(${a} ${r} ${r})`} />;
        })}
        <Circle cx={r} cy={r} r={r - 8} fill={t.accent} />
        <Circle cx={r} cy={r} r={r - 15} fill="none" stroke={t.onAccent} strokeOpacity={0.22} strokeWidth={1.2} />
      </Svg>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ color: t.onAccent, fontSize: 21, fontWeight: '800', letterSpacing: 0.5 }}>{label}</Text>
        {sub ? <Text style={{ color: t.onAccent, opacity: 0.75, fontSize: 12, marginTop: 2 }}>{sub}</Text> : null}
      </View>
    </Pressable>
  );
}
