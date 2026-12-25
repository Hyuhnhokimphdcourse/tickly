import { useState } from 'react';
import { View } from 'react-native';

import { Button, Card, Chip, Field, Group, IconButton, ListRow, Row, Section, T } from '@/components/ui';
import { useNow } from '@/hooks/use-now';
import { serviceDue } from '@/lib/insights';
import { addService, deleteService } from '@/lib/store';
import { SERVICE_LABEL, type ServiceKind, type Watch } from '@/lib/types';
import { dayKey, DAY_MS, num } from '@/lib/util';
import { S, useT } from '@/theme';

const KINDS = Object.keys(SERVICE_LABEL) as ServiceKind[];

/** Service history of one watch, with the next recommended overhaul. */
export function ServiceSection({ watch: w }: { watch: Watch }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [armed, setArmed] = useState<string | null>(null);
  const now = useNow();
  const [form, setForm] = useState(() => ({ date: dayKey(now), kind: (w.movement === 'quartz' ? 'battery' : 'overhaul') as ServiceKind, shop: '', cost: '', notes: '' }));
  const due = serviceDue(w, now);
  const list = (w.services ?? []).slice().reverse();
  const valid = /^\d{4}-\d{2}-\d{2}$/.test(form.date) && isFinite(Date.parse(form.date));

  const dueText = (() => {
    if (!due) {
      if (w.movement === 'quartz') return null;
      return w.spec.serviceYears == null ? '시계 정보에 권장 오버홀 주기를 넣으면 다음 시기를 알려 드립니다.' : '최근 오버홀이나 입수일을 넣으면 다음 시기를 계산합니다.';
    }
    const d = new Date(due.due);
    const ym = `${d.getFullYear()}년 ${d.getMonth() + 1}월`;
    const days = Math.round((due.due - now) / DAY_MS);
    return due.overdue
      ? `권장 시기(${ym})가 지났습니다. ${due.base === 'service' ? '최근 오버홀' : '입수일'} 기준 ${w.spec.serviceYears}년.`
      : `다음 오버홀 권장 ${ym}, ${days > 60 ? `약 ${Math.round(days / 30)}개월` : `${days}일`} 남았습니다.`;
  })();

  const save = () => {
    if (!valid) return;
    addService(w.id, { date: form.date, kind: form.kind, shop: form.shop.trim(), cost: num(form.cost.replace(/[^\d.]/g, '')), notes: form.notes.trim() });
    setOpen(false);
    setForm(f => ({ ...f, shop: '', cost: '', notes: '' }));
  };

  return (
    <Section title="서비스 이력" right={<Button kind="ghost" icon={open ? 'close' : 'plus'} title={open ? '닫기' : '기록 추가'} onPress={() => setOpen(!open)} />}>
      {dueText ? <T k="small" color={due?.overdue ? t.warn : t.muted} style={{ paddingHorizontal: 4 }}>{dueText}</T> : null}
      {open ? (
        <Card style={{ gap: S.md }}>
          <Row wrap gap={6}>{KINDS.map(k => <Chip key={k} label={SERVICE_LABEL[k]} selected={form.kind === k} onPress={() => setForm({ ...form, kind: k })} />)}</Row>
          <Row gap={S.md}>
            <Field label="날짜" value={form.date} onChangeText={v => setForm({ ...form, date: v })} placeholder="YYYY-MM-DD" />
            <Field label="비용" value={form.cost} onChangeText={v => setForm({ ...form, cost: v })} keyboardType="number-pad" placeholder="예: 180000" />
          </Row>
          <Field label="맡긴 곳" value={form.shop} onChangeText={v => setForm({ ...form, shop: v })} placeholder="공식 서비스센터, 수리점 이름" />
          <Field label="메모" value={form.notes} onChangeText={v => setForm({ ...form, notes: v })} placeholder="교체 부품, 측정값, 보증 기간" multiline />
          {!valid ? <T k="small" color={t.bad}>날짜는 2026-01-31 형식으로 넣으세요.</T> : null}
          <Button kind="primary" title="이력에 추가" disabled={!valid} onPress={save} />
        </Card>
      ) : null}
      {list.length ? (
        <Group>
          {list.map((s, i) => (
            <ListRow key={s.id} first={i === 0} subLines={8}
              title={`${SERVICE_LABEL[s.kind]}, ${s.date}`}
              sub={[s.shop, s.cost != null ? `${s.cost.toLocaleString()}원` : '', s.notes].filter(Boolean).join('\n') || undefined}
              right={armed === s.id
                ? <Button kind="danger" title="삭제" onPress={() => { deleteService(w.id, s.id); setArmed(null); }} />
                : <IconButton icon="trash" label="이력 삭제" color={t.faint} onPress={() => setArmed(s.id)} />} />
          ))}
        </Group>
      ) : !open ? (
        <View style={{ paddingHorizontal: 4 }}><T k="small">오버홀, 조정, 전지 교체 같은 정비 기록을 남겨 두면 다음 시기를 계산합니다.</T></View>
      ) : null}
    </Section>
  );
}
