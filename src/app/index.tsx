import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';

import { SyncBanner } from '@/components/sync-banner';
import { TimingDiagram } from '@/components/charts';
import { InputPanel } from '@/components/input-panel';
import { CrownButton, RegulatorScale } from '@/components/regulator';
import { Button, Card, Chip, Header, Pill, Row, Screen, Section, Stat, T } from '@/components/ui';
import { STANDARD_BPH, STATE_LABEL, type LockState } from '@/dsp/timegrapher';
import { useTimegrapher } from '@/hooks/use-timegrapher';
import { audioFilesSupported, pickAudio, shareWav } from '@/lib/audio-files';
import { shareText } from '@/lib/files';
import { addReading, useStore } from '@/lib/store';
import { POSITIONS, type Position } from '@/lib/types';
import { fmtDeg, fmtMs, fmtRate, watchName } from '@/lib/util';
import { F, S, useT } from '@/theme';

const STATE_LEVEL: Record<LockState, 'good' | 'warn' | 'bad' | 'none'> = {
  idle: 'none', listening: 'none', searching: 'none', locked: 'good', weak: 'warn', noisy: 'bad', lost: 'warn',
};

/** One-line reading of a finished measurement against the maker's spec and the usual amplitude range. */
function verdicts(rate: number | null, amp: number | null, be: number | null, spec: { lo: number; hi: number } | null) {
  const out: { level: 'good' | 'warn' | 'bad'; text: string }[] = [];
  if (rate != null && spec) {
    if (rate < spec.lo) out.push({ level: 'warn', text: `사양보다 느림 (${fmtRate(spec.lo, 0)}/${fmtRate(spec.hi, 0)})` });
    else if (rate > spec.hi) out.push({ level: 'warn', text: `사양보다 빠름 (${fmtRate(spec.lo, 0)}/${fmtRate(spec.hi, 0)})` });
    else out.push({ level: 'good', text: '사양 범위 안' });
  }
  if (rate != null && Math.abs(rate) >= 120) out.push({ level: 'bad', text: '자기화 의심 (하루 2분 이상)' });
  if (amp != null) out.push(amp < 200 ? { level: 'bad', text: '진폭 낮음, 점검 권장' } : amp < 250 ? { level: 'warn', text: '진폭 다소 낮음' } : amp > 315 ? { level: 'warn', text: '진폭 과다' } : { level: 'good', text: '진폭 양호' });
  if (be != null) out.push(be > 1 ? { level: 'warn', text: '비트에러 조정 권장' } : { level: 'good', text: '비트에러 양호' });
  return out;
}

export default function MeasureScreen() {
  const t = useT();
  const params = useLocalSearchParams<{ watchId?: string }>();
  const { data } = useStore();
  const watches = useMemo(
    () => data.watches.filter(w => !w.archived && w.movement !== 'quartz').sort((a, b) => a.order - b.order),
    [data.watches],
  );
  // explicit pick, remembered per incoming ?watchId so a new deep link wins over an old pick
  const [picked, setPicked] = useState<{ param?: string; id: string | null } | null>(null);
  const [position, setPosition] = useState<Position | null>(null);
  const [mode, setMode] = useState<'standard' | 'long'>('standard');
  const [bphChoice, setBphChoice] = useState<number | 'watch' | 'auto'>('watch');
  const [saved, setSaved] = useState(false);
  const [doneKeys, setDoneKeys] = useState<Position[]>([]);
  // lift angle the analysis ran with; amplitude scales linearly with it (A = LA / 2·sin(π·τ/T))
  const [measLA, setMeasLA] = useState<number | null>(null);
  const tg = useTimegrapher();

  const linked = params.watchId && data.watches.some(w => w.id === params.watchId) ? params.watchId : null;
  const watchId = picked && picked.param === params.watchId ? picked.id : linked ?? (watches.length === 1 ? watches[0].id : null);
  const setWatchId = (id: string | null) => setPicked({ param: params.watchId, id });

  const watch = data.watches.find(w => w.id === watchId) ?? null;
  const bph = bphChoice === 'auto' ? null : bphChoice === 'watch' ? watch?.bph ?? null : bphChoice;
  const liftAngle = watch?.liftAngle ?? data.settings.defaultLiftAngle;
  const laIsDefault = watch?.liftAngle == null;
  const seconds = mode === 'long' ? data.settings.longSeconds : data.settings.standardSeconds;
  const spec = watch && watch.spec.accMin != null && watch.spec.accMax != null ? { lo: watch.spec.accMin, hi: watch.spec.accMax } : null;
  const r = tg.result;
  const running = tg.phase === 'running';
  const done = tg.phase === 'done';
  const state: LockState = running ? r?.state ?? 'listening' : done ? (r?.state ?? 'idle') : 'idle';
  const amp = r?.amplitude != null && measLA ? (r.amplitude * liftAngle) / measLA : null;

  const begin = () => {
    setSaved(false);
    setMeasLA(liftAngle);
    void tg.start({ bph, liftAngle, seconds });
  };
  const save = () => {
    if (!watch || !r || r.rate == null || r.bph == null) return;
    addReading({
      watchId: watch.id, position, rate: r.rate, beatError: r.beatError, amplitude: amp,
      bph: r.bph, liftAngle, quality: r.quality, beats: r.beats, seconds: Math.round(r.elapsed),
    });
    setSaved(true);
    if (position) {
      // positional session: go on with the next position not measured yet
      const doneNow = doneKeys.includes(position) ? doneKeys : [...doneKeys, position];
      setDoneKeys(doneNow);
      const next = POSITIONS.find(p => !doneNow.includes(p.key));
      if (next) {
        setPosition(next.key);
        setFileMsg(`다음 자세는 ${next.short} ${next.label}입니다. 시계를 그렇게 두고 다시 재기를 누르세요.`);
      } else {
        setFileMsg('여섯 자세를 모두 쟀습니다. 시계 기록에서 자세별 차이를 확인하세요.');
      }
    }
  };

  const [fileMsg, setFileMsg] = useState<string | null>(null);
  const sendRecording = async () => {
    const rec = tg.recording(15);
    if (!rec) { setFileMsg('보낼 녹음이 없습니다. 먼저 측정을 시작하세요.'); return; }
    const d = new Date();
    const p2 = (n: number) => String(n).padStart(2, '0');
    const stamp = `${d.getFullYear()}${p2(d.getMonth() + 1)}${p2(d.getDate())}-${p2(d.getHours())}${p2(d.getMinutes())}`;
    const res = await shareWav(rec.wav, `tickly-${stamp}${watch ? `-${(watch.caliber || watch.model || 'watch').replace(/\W+/g, '')}` : ''}.wav`);
    setFileMsg(res === 'cancelled' ? null : res === 'shared' ? '녹음 파일을 공유했습니다.' : '녹음 파일을 저장했습니다.');
  };
  const measureFile = async () => {
    setFileMsg(null);
    try {
      const f = await pickAudio();
      if (!f) return;
      setSaved(false);
      setMeasLA(liftAngle);
      tg.analyzePcm(f.pcm, f.sampleRate, { bph, liftAngle });
      setFileMsg(`${f.name}, ${(f.pcm.length / f.sampleRate).toFixed(0)}초 분석`);
    } catch {
      tg.reset();
      setFileMsg('이 파일을 열지 못했습니다. m4a나 wav 녹음 파일을 고르세요.');
    }
  };

  const shareResult = async () => {
    if (!r || r.rate == null) return;
    const pos = position ? POSITIONS.find(p => p.key === position)?.label : null;
    const text = [
      watch ? watchName(watch) : '기계식 시계',
      `일오차 ${fmtRate(r.rate)} 초/일`,
      `비트에러 ${fmtMs(r.beatError)} ms`,
      `진폭 ${fmtDeg(amp)}°`,
      `${r.bph?.toLocaleString() ?? '—'} bph${pos ? `, ${pos}` : ''}`,
      'Tickly 타임그래퍼로 측정',
    ].join('\n');
    const res = await shareText(text);
    setFileMsg(res === 'copied' ? '측정 결과를 복사했습니다.' : res === 'failed' ? '공유하지 못했습니다.' : null);
  };

  const progress = running ? Math.min(1, tg.lockElapsed / seconds) : done ? 1 : 0;
  const vs = done && r?.rate != null ? verdicts(r.rate, amp, r.beatError, spec) : [];
  const hint = running
    ? r?.state === 'locked'
      ? `측정 중 ${Math.floor(tg.lockElapsed)}/${seconds}초, ${r.beats}비트`
      : state === 'noisy' ? '주변 소음이 큽니다. 조용한 곳으로 옮기세요.'
      : state === 'weak' || state === 'lost' ? '소리가 약합니다. 시계를 눕히고 휴대폰 아래쪽을 유리에 붙이세요.'
      : '틱 소리를 찾는 중입니다.'
    : done
      ? r?.rate != null ? `${r.beats}비트를 분석했습니다. 비트 간격 흔들림 ${r.jitterMs?.toFixed(2) ?? '—'}ms` : '비트를 찾지 못했습니다. 아래 안내대로 다시 대 보세요.'
      : `시계를 눕히고 휴대폰을 세워 아래쪽 마이크를 유리에 대세요. 소리를 잡은 뒤 ${seconds}초 잽니다.`;

  return (
    <Screen>
      <SyncBanner />
      <Header title="측정" />

      {watches.length ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: S.sm }} style={{ marginHorizontal: -S.lg }}>
          <View style={{ width: S.lg - S.sm }} />
          <Chip label="시계 없이" selected={watchId == null} onPress={() => setWatchId(null)} />
          {watches.map(w => (
            <Chip key={w.id} label={watchName(w)} selected={w.id === watchId} onPress={() => { setWatchId(w.id); setBphChoice('watch'); }} />
          ))}
          <View style={{ width: S.lg - S.sm }} />
        </ScrollView>
      ) : (
        <Row style={{ justifyContent: 'space-between' }}>
          <T k="small" style={{ flex: 1 }}>시계를 등록하면 측정값이 시계별로 저장됩니다.</T>
          <Button kind="ghost" icon="plus" title="시계 등록" onPress={() => router.push('/collection/edit')} />
        </Row>
      )}

      <Card style={{ gap: S.lg, paddingTop: S.lg, paddingBottom: S.xl }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <Pill level={done ? (r?.rate != null ? 'good' : 'warn') : STATE_LEVEL[state]}>{done ? (r?.rate != null ? '완료' : '못 잡음') : running ? STATE_LABEL[state] : '대기'}</Pill>
          <Text style={{ fontFamily: F.num, color: t.muted, fontSize: 15 }}>
            {r?.bph ? `${r.bph.toLocaleString()} bph${r.bphAuto ? ' 자동' : ''}` : bph ? `${bph.toLocaleString()} bph` : 'bph 자동'}
          </Text>
        </Row>

        <View style={{ alignItems: 'center' }}>
          <Row gap={6} style={{ alignItems: 'baseline' }}>
            <T k="bignum" numberOfLines={1} color={r?.rate == null ? t.line : t.ink}>{r?.rate == null ? '----' : fmtRate(r.rate)}</T>
            <T k="small" style={{ fontSize: 15 }}>초/일</T>
          </Row>
          <RegulatorScale rate={r?.rate ?? null} spec={spec} />
        </View>

        <Row gap={S.lg}>
          <Stat label="비트에러" value={fmtMs(r?.beatError)} unit="ms" />
          <Stat label="진폭" value={fmtDeg(amp)} unit="°" />
          <Stat label="신호" value={r ? `${Math.round(r.quality * 100)}` : '—'} unit="%" />
        </Row>

        {vs.length ? (
          <Row wrap gap={6}>{vs.map(v => <Pill key={v.text} level={v.level}>{v.text}</Pill>)}</Row>
        ) : null}

        <View style={{ gap: S.sm }}>
          <View style={{ height: 3, borderRadius: 2, backgroundColor: t.surface2, overflow: 'hidden' }}>
            <View style={{ width: `${progress * 100}%`, height: 3, backgroundColor: t.ruby }} />
          </View>
          <T k="small">{hint}</T>
        </View>

        <TimingDiagram points={r?.diagram ?? []} />
        {tg.diag ? <InputPanel diag={tg.diag} running={running} /> : null}
        {tg.error ? <T k="small" color={t.bad}>{tg.error}</T> : null}

        {running ? (
          <Button kind="danger" title="중지" onPress={tg.stop} />
        ) : done ? (
          <View style={{ gap: S.sm }}>
            <Row gap={S.sm}>
              {watch || saved ? (
                <Button style={{ flex: 1 }} kind="primary" icon={saved ? 'check' : undefined}
                  title={saved ? '저장했습니다' : '기록에 저장'} disabled={saved || r?.rate == null} onPress={save} />
              ) : (
                <View style={{ flex: 1, justifyContent: 'center' }}>
                  <T k="small">{watches.length ? '저장하려면 위에서 시계를 고르세요.' : '저장하려면 시계를 등록하세요.'}</T>
                </View>
              )}
              <Button title="다시 재기" onPress={begin} />
            </Row>
            <Row gap={S.sm} wrap style={{ justifyContent: 'center' }}>
              {r?.rate != null ? <Button kind="ghost" icon="share" title="결과 공유" onPress={() => void shareResult()} /> : null}
              {saved && watch ? <Button kind="ghost" icon="watch" title="시계 기록 보기" onPress={() => router.push(`/collection/${watch.id}`)} /> : null}
            </Row>
          </View>
        ) : (
          <CrownButton label="시작" sub="마이크로 측정" onPress={begin} />
        )}
        {audioFilesSupported && !running ? (
          <Row gap={S.sm} wrap style={{ justifyContent: 'center' }}>
            {tg.diag && tg.diag.info !== '녹음 파일' ? <Button kind="ghost" icon="share" title="녹음 파일 내보내기" onPress={() => void sendRecording()} /> : null}
            <Button kind="ghost" icon="mic" title="녹음 파일로 측정" onPress={() => void measureFile()} />
          </Row>
        ) : null}
        {fileMsg ? <T k="small">{fileMsg}</T> : null}
      </Card>

      <Section title="자세">
        <Row wrap gap={S.sm}>
          {POSITIONS.map(p => (
            <Chip key={p.key} icon={doneKeys.includes(p.key) ? 'check' : undefined} label={`${p.short} ${p.label}`} selected={position === p.key} onPress={() => setPosition(position === p.key ? null : p.key)} />
          ))}
        </Row>
        <T k="small" style={{ paddingHorizontal: 4 }}>자세를 고르고 재서 저장하면 다음 자세로 넘어갑니다. 여러 자세의 값은 시계 기록에서 자세별 차이로 보여 줍니다.</T>
      </Section>

      <Section title="측정 설정">
        <Card style={{ gap: S.md }}>
          <Row style={{ justifyContent: 'space-between' }}>
            <T>길이</T>
            <Row gap={S.sm}>
              <Chip label={`기본 ${data.settings.standardSeconds}초`} selected={mode === 'standard'} onPress={() => setMode('standard')} />
              <Chip label={`길게 ${data.settings.longSeconds}초`} selected={mode === 'long'} onPress={() => setMode('long')} />
            </Row>
          </Row>
          <View style={{ gap: S.sm }}>
            <T>진동수</T>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: S.sm }}>
              {watch?.bph ? <Chip label={`시계 설정 ${watch.bph.toLocaleString()}`} selected={bphChoice === 'watch'} onPress={() => setBphChoice('watch')} /> : null}
              <Chip label="자동" selected={bphChoice === 'auto' || (bphChoice === 'watch' && !watch?.bph)} onPress={() => setBphChoice('auto')} />
              {STANDARD_BPH.map(b => <Chip key={b} label={b.toLocaleString()} selected={bphChoice === b} onPress={() => setBphChoice(b)} />)}
            </ScrollView>
          </View>
          <Row style={{ justifyContent: 'space-between' }}>
            <T>리프트각</T>
            <T k="num">{`${liftAngle}°${laIsDefault ? ' (기본값)' : ''}`}</T>
          </Row>
          {laIsDefault ? <T k="small">진폭은 리프트각이 맞아야 정확합니다. 시계 정보에 칼리버의 리프트각을 넣으세요.</T> : null}
        </Card>
      </Section>

      <Section title="정확하게 재려면">
        <View style={{ gap: 8, paddingHorizontal: 4 }}>
          {[
            '태엽을 끝까지 감고, 조용한 방에서 잽니다.',
            '시계를 눕히고 휴대폰을 세워 아래쪽 마이크를 유리나 케이스백에 평평하게 붙입니다.',
            '진동수 자동 인식이 안 되면 1초 파형의 틱 수에 3600을 곱한 값을 고르세요. 6개면 21,600, 8개면 28,800입니다.',
            '진폭은 자리 잡는 데 시간이 걸립니다. 긴 측정(60초)을 권합니다.',
            '블루투스 이어폰은 끊어 두세요. 내장 마이크를 써야 합니다.',
            '휴대폰 오디오 클럭의 오차가 일오차에 더해집니다. 실제로 찼을 때의 오차는 정밀 로그로 확인하세요.',
          ].map(s => (
            <Row key={s} gap={10} style={{ alignItems: 'flex-start' }}>
              <View style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: t.ruby, marginTop: 8 }} />
              <T k="small" style={{ flex: 1 }}>{s}</T>
            </Row>
          ))}
        </View>
      </Section>
    </Screen>
  );
}
