import { router } from 'expo-router';
import { useMemo } from 'react';
import { View } from 'react-native';

import { Heatmap } from '@/components/charts';
import { InstallCard } from '@/components/install-card';
import { Card, Chip, Group, Header, IconButton, ListRow, Row, Screen, Section, T, levelColors } from '@/components/ui';
import { Icon } from '@/components/icons';
import { useSync } from '@/lib/cloud/sync';
import { stamp } from '@/lib/export';
import { saveTextFile } from '@/lib/files';
import { todos, weekly, type Todo } from '@/lib/insights';
import { useNow } from '@/hooks/use-now';
import { exportJson, markBackedUp, toggleWear, useStore } from '@/lib/store';
import { dayKey, fmtRate, watchName } from '@/lib/util';
import { S, useT } from '@/theme';

export default function RecordScreen() {
  const t = useT();
  const { data } = useStore();
  const sync = useSync();
  const watches = useMemo(() => data.watches.filter(w => !w.archived).sort((a, b) => a.order - b.order), [data.watches]);
  const now = useNow();
  const today = dayKey(now);
  const counts = useMemo(() => Object.fromEntries(Object.entries(data.wear).map(([k, v]) => [k, v.length])), [data.wear]);
  const todo = useMemo(() => todos(data, now, { syncOn: sync.enabled }), [data, now, sync.enabled]);
  const week = useMemo(() => weekly(data, now), [data, now]);
  const streak = useMemo(() => {
    let n = 0;
    for (const d = new Date(now); ; d.setDate(d.getDate() - 1)) { if (data.wear[dayKey(d.getTime())]?.length) n++; else break; }
    return n;
  }, [data.wear, now]);

  const go = async (td: Todo) => {
    if (td.action === 'backup') {
      const r = await saveTextFile(`tickly-backup-${stamp()}.json`, exportJson(), 'application/json');
      if (r !== 'cancelled') markBackedUp();
      return;
    }
    if (td.action === 'measure') router.navigate({ pathname: '/', params: { watchId: td.watchId } });
    else if (td.action === 'log') {
      const open = data.cycles.find(c => c.watchId === td.watchId && c.endedAt == null);
      router.navigate(open ? `/precision/${open.id}` : `/collection/${td.watchId}`);
    } else router.navigate(`/collection/${td.watchId}`);
  };

  return (
    <Screen>
      <Header title="기록" right={<IconButton icon="gear" label="설정" color={t.accent} onPress={() => router.push('/profile/settings')} />} />
      <InstallCard />

      <Section title="할 일">
        {todo.length ? (
          <Group>
            {todo.map((td, i) => (
              <ListRow key={td.key} first={i === 0} title={td.title} sub={td.detail} onPress={() => void go(td)}
                left={<View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: td.level === 'none' ? t.accent : levelColors(td.level, t).fg }} />} />
            ))}
          </Group>
        ) : (
          <T k="small" style={{ paddingHorizontal: 4 }}>{watches.length ? '지금 챙길 일이 없습니다. 측정과 정밀 로그가 최신입니다.' : '시계를 등록하면 측정, 정밀 로그, 오버홀 시기를 여기서 알려 줍니다.'}</T>
        )}
      </Section>

      <Section title="오늘 착용">
        {watches.length ? (
          <Row wrap gap={S.sm}>
            {watches.map(w => <Chip key={w.id} icon={(data.wear[today] ?? []).includes(w.id) ? 'check' : undefined} label={watchName(w)} selected={(data.wear[today] ?? []).includes(w.id)} onPress={() => toggleWear(w.id)} />)}
          </Row>
        ) : <T k="small" style={{ paddingHorizontal: 4 }}>시계를 등록하면 착용 기록을 남길 수 있습니다.</T>}
      </Section>

      <Section title="착용 달력" right={<T k="small">{`${streak}일 연속`}</T>}>
        <Card><Heatmap counts={counts} /></Card>
      </Section>

      <Section title="지난 7일">
        <Group>
          <ListRow first title="측정" right={`${week.count}회`} />
          <ListRow title="평균 일오차" right={week.avg != null ? `${fmtRate(week.avg)} s/d` : '—'} />
          <ListRow title="가장 많이 찬 시계" right={week.topWatch ? `${watchName(week.topWatch)}, ${week.topDays}일` : '—'} />
          <ListRow title="가장 정확했던 측정" right={week.best && week.bestWatch ? `${watchName(week.bestWatch)} ${fmtRate(week.best.rate)}` : '—'} />
          <ListRow title="정밀 로그 기록" right={`${week.logs}개 사이클`} />
        </Group>
      </Section>

      <Group>
        <ListRow first title="설정, 백업, 동기화" sub="구글 드라이브, 백업 파일과 CSV, 측정 설정, 전파시계 맞추기, 출처"
          left={<Icon name="gear" size={20} color={t.accent} />} onPress={() => router.push('/profile/settings')} />
      </Group>
    </Screen>
  );
}
