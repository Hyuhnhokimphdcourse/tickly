import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';

import { Button, Card, Chip, Row, T } from '@/components/ui';
import { jjySupported, startJjy, type JjySession } from '@/audio/jjy';
import { F, mono, S, useT } from '@/theme';

const TAG = 'jjy';
const SYM_LABEL: Record<string, string> = { M: '마커', '0': '비트 0', '1': '비트 1' };

/** Radio-controlled watch sync: plays a JJY timecode whose 3rd harmonic sits on 40/60 kHz. */
export function JjyPanel() {
  const t = useT();
  const [carrier, setCarrier] = useState<40 | 60>(60);
  const [running, setRunning] = useState(false);
  const [status, setStatus] = useState<ReturnType<JjySession['status']>>(null);
  const [elapsed, setElapsed] = useState(0);
  const ref = useRef<JjySession | null>(null);
  const startedAt = useRef(0);

  useEffect(() => () => { ref.current?.stop(); void deactivateKeepAwake(TAG).catch(() => {}); }, []);
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setStatus(ref.current?.status() ?? null);
      setElapsed(Math.floor((Date.now() - startedAt.current) / 1000));
    }, 250);
    return () => clearInterval(id);
  }, [running]);

  const toggle = () => {
    if (running) {
      ref.current?.stop();
      ref.current = null;
      setRunning(false);
      void deactivateKeepAwake(TAG).catch(() => {});
      return;
    }
    ref.current = startJjy(carrier); // synchronous inside the tap (iOS WebKit)
    startedAt.current = Date.now();
    setElapsed(0);
    setRunning(true);
    void activateKeepAwakeAsync(TAG).catch(() => {});
  };

  if (!jjySupported) return <T k="small">웹 버전에서만 지원됩니다.</T>;
  const jst = status ? new Date(status.minuteMs + 9 * 3600e3) : null;
  return (
    <Card style={{ gap: S.md }}>
      <Row wrap gap={S.sm}>
        <Chip label="60 kHz 규슈 송신소" selected={carrier === 60} onPress={() => !running && setCarrier(60)} />
        <Chip label="40 kHz 후쿠시마 송신소" selected={carrier === 40} onPress={() => !running && setCarrier(40)} />
      </Row>
      <Button kind={running ? 'default' : 'primary'} icon="radio" title={running ? '송출 중지' : '시간 신호 송출'} onPress={toggle} />
      {running && status && jst ? (
        <View style={{ gap: 2 }}>
          <T style={{ fontFamily: mono }}>
            {`${String(jst.getUTCHours()).padStart(2, '0')}:${String(jst.getUTCMinutes()).padStart(2, '0')} 신호, ${String(status.second).padStart(2, '0')}초째 ${SYM_LABEL[status.symbol] ?? status.symbol}`}
          </T>
          <T k="small" color={t.muted}>{`${Math.floor(elapsed / 60)}분 ${elapsed % 60}초째 송출 중. 시계가 받기까지 보통 3–10분 걸립니다.`}</T>
        </View>
      ) : null}
      <View style={{ gap: 6 }}>
        {[
          '유선 이어폰을 연결합니다. 아이폰은 USB-C나 라이트닝 젠더가 필요합니다. 무음 모드를 끄고 볼륨을 최대로 올리세요.',
          '이어폰 선을 시계에 감거나, 이어폰을 시계 바로 옆에 둡니다.',
          '시계를 강제 수신 모드로 바꿉니다. G-SHOCK은 보통 수신 버튼을 길게 누르면 RC나 READY가 표시됩니다.',
          '화면을 켠 채로 수신이 끝날 때까지 기다립니다. 휴대폰 시계(자동 설정)가 기준입니다.',
        ].map((s, i) => (
          <Row key={i} gap={10} style={{ alignItems: 'flex-start' }}>
            <T k="small" style={{ fontFamily: F.numSemi, width: 12, color: t.ruby }}>{String(i + 1)}</T>
            <T k="small" style={{ flex: 1 }}>{s}</T>
          </Row>
        ))}
      </View>
      <T k="small" color={t.faint}>20 kHz(40 kHz용은 13.333 kHz) 소리의 3차 고조파가 송신소 주파수가 되어 이어폰 선에서 아주 약한 장파로 나옵니다. 기기와 이어폰에 따라 안 될 수 있습니다.</T>
    </Card>
  );
}
