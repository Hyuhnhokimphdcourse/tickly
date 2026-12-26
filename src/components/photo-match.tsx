import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { Button, Card, Group, ListRow, Pill, Row, T } from '@/components/ui';
import type { CatalogEntry } from '@/lib/catalog';
import type { DialColor } from '@/lib/catalog-data';
import type { Scan } from '@/lib/vision/match';
import { scanPhoto, scanSupported, type ScanResult } from '@/lib/vision/scan';
import { S, useT } from '@/theme';

const COLOR: Record<DialColor, string> = { black: '검정', white: '흰색', grey: '회색', blue: '파랑', green: '초록', red: '빨강', orange: '주황', yellow: '노랑', brown: '갈색', purple: '보라' };

/** Reads the dial in a newly picked photo and offers up to three models. Mount with key={photo uri}. */
export function PhotoMatch({ uri, applied, onScan, onPick }: { uri: string; applied: string | null; onScan: (s: Scan) => void; onPick: (e: CatalogEntry) => void }) {
  const t = useT();
  const [res, setRes] = useState<ScanResult | 'error' | null>(null);
  const [tries, setTries] = useState(0);
  useEffect(() => {
    if (!scanSupported) return;
    let live = true;
    scanPhoto(uri).then(r => { if (live) { setRes(r); onScan(r.scan); } }, () => { if (live) setRes('error'); });
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uri, tries]);
  if (!scanSupported) return null;
  if (!res) return (
    <Row gap={S.sm}><ActivityIndicator color={t.accent} /><T k="small" style={{ flex: 1 }}>다이얼 글자를 읽는 중입니다. 처음 한 번은 약 30MB를 내려받습니다.</T></Row>
  );
  if (res === 'error') return (
    <Row gap={S.sm}><T k="small" color={t.bad} style={{ flex: 1 }}>인식 도구를 불러오지 못했습니다. 인터넷 연결을 확인하세요.</T><Button title="다시 시도" onPress={() => { setRes(null); setTries(n => n + 1); }} /></Row>
  );
  const { scan, candidates } = res;
  if (!candidates.length) return (
    <T k="small">{scan.brand ? `${scan.brand} 시계로 보이지만 내장 목록에 없는 브랜드입니다. 모델을 직접 넣고 저장하면 다음부터 이 사진과 비슷한 시계를 알아봅니다.`
      : '다이얼 글자를 읽지 못했습니다. 다이얼이 화면에 꽉 차게, 반사 없이 정면에서 다시 찍어 보세요.'}</T>
  );
  return (
    <View style={{ gap: S.sm }}>
      <T style={{ fontWeight: '700' }}>이 시계인가요?</T>
      <Group>
        {candidates.map((c, i) => (
          <ListRow key={c.entry.key} first={i === 0} chevron={false} onPress={() => onPick(c.entry)}
            title={`${c.entry.brand} ${c.entry.model}`} sub={[c.entry.ref, `칼리버 ${c.entry.caliber}`].filter(Boolean).join('\n')}
            right={applied === c.entry.key ? <Pill level="good">선택함</Pill> : c.learned ? <Pill accent>등록한 사진</Pill> : c.colorMatch ? <Pill>색 일치</Pill> : null} />
        ))}
      </Group>
      <T k="small">{`읽은 글자: ${scan.words.slice(0, 5).join(', ')}${scan.color ? ` / 다이얼 ${COLOR[scan.color]}` : ''}. 같은 라인은 색만 다른 레퍼런스가 많으니, 뒷면의 레퍼런스 번호와 맞춰 보세요.`}</T>
    </View>
  );
}

export function PhotoMatchCard(p: Parameters<typeof PhotoMatch>[0]) {
  return scanSupported ? <Card><PhotoMatch {...p} /></Card> : null;
}
