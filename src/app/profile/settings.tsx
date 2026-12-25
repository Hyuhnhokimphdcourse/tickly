import Constants from 'expo-constants';
import { useEffect, useState } from 'react';
import { Linking, Pressable, TextInput, View } from 'react-native';

import { Icon } from '@/components/icons';
import { JjyPanel } from '@/components/jjy-panel';
import { Button, Card, Chip, Field, Group, ListRow, Row, Screen, Section, T } from '@/components/ui';
import { connectDrive, disconnectDrive, prepareDrive, syncNow, useSync } from '@/lib/cloud/sync';
import { precisionCsv, readingsCsv, servicesCsv, stamp } from '@/lib/export';
import { filePickSupported, pickTextFile, saveTextFile } from '@/lib/files';
import { getApiKey, setApiKey } from '@/lib/keychain';
import { exportJson, importJson, markBackedUp, patchSettings, useStore } from '@/lib/store';
import { code, R, S, useT } from '@/theme';

const REFS = [
  ['tg — 오픈소스 타임그래퍼, 진폭과 비트에러의 정의', 'https://github.com/vacaboja/tg'],
  ['Watchscanning — 타임그래퍼 판독 기준', 'https://www.watchscanning.com/guides/how-to-read-a-timegrapher/'],
  ['Watchscanning — 자기화 진단', 'https://www.watchscanning.com/guides/magnetized-watch-fix/'],
  ['Horopedia — 일오차(rate)의 정의', 'https://horopedia.org/rate/'],
  ['COSC — 크로노미터 인증 기준', 'https://www.cosc.swiss/chronometer-certified'],
  ['Caliber Corner — 진폭과 리프트각', 'https://calibercorner.com/amplitude/'],
] as const;

const PRIVACY_URL = 'https://hyuhnhokimphdcourse.github.io/tickly/privacy.html';
const ISSUES_URL = 'https://github.com/Hyuhnhokimphdcourse/tickly/issues';

function LinkRowPlain({ title, url }: { title: string; url: string }) {
  const t = useT();
  return (
    <Pressable accessibilityRole="link" onPress={() => void Linking.openURL(url)}>
      <Row gap={6}><Icon name="link" size={14} color={t.accent} /><T k="small" color={t.accent}>{title}</T></Row>
    </Pressable>
  );
}

function LinkRow({ title, url, first }: { title: string; url: string; first?: boolean }) {
  const t = useT();
  return <ListRow first={first} title={title} right={<Icon name="link" size={16} color={t.faint} />} chevron={false} onPress={() => void Linking.openURL(url)} />;
}

export default function SettingsScreen() {
  const t = useT();
  const { data } = useStore();
  const [key, setKey] = useState('');
  const [keyMsg, setKeyMsg] = useState('');
  const [la, setLa] = useState(String(data.settings.defaultLiftAngle));
  const [importText, setImportText] = useState('');
  const [fileMsg, setFileMsg] = useState('');
  const sync = useSync();
  const [armOff, setArmOff] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);

  useEffect(() => { void getApiKey().then(k => { if (k) setKey(k); }); prepareDrive(); }, []);

  const save = async (name: string, text: string, mime: string) => {
    const r = await saveTextFile(name, text, mime);
    if (r !== 'cancelled' && name.endsWith('.json')) markBackedUp();
    setFileMsg(r === 'cancelled' ? '' : r === 'shared' ? `${name} 파일을 공유했습니다.` : `${name} 파일을 저장했습니다.`);
  };
  const restoreFile = async () => {
    try {
      const f = await pickTextFile('application/json,.json');
      if (!f) return;
      setFileMsg(importJson(f.text) ? `${f.name}의 기록을 합쳤습니다.` : '백업 파일 형식이 아닙니다.');
    } catch {
      setFileMsg('파일을 읽지 못했습니다.');
    }
  };

  return (
    <Screen>
      {sync.supported ? (
        <Section title="구글 드라이브 백업과 동기화">
          <Card style={{ gap: S.md }}>
            {sync.enabled ? (
              <>
                <Row style={{ justifyContent: 'space-between' }}>
                  <Row gap={S.sm} style={{ flex: 1 }}>
                    <Icon name="cloud" size={20} color={t.accent} />
                    <T style={{ fontWeight: '700', flex: 1 }} numberOfLines={1}>{sync.email ?? '연결됨'}</T>
                  </Row>
                  <T k="small" color={sync.status === 'ok' ? t.good : sync.status === 'error' ? t.bad : t.warn}>
                    {sync.status === 'ok' ? '동기화됨' : sync.status === 'syncing' ? '동기화 중' : sync.status === 'needs-auth' ? '다시 연결 필요' : '오류'}
                  </T>
                </Row>
                <T k="small">{`내 드라이브의 Tickly 폴더에 저장합니다.${sync.lastSync ? ` 마지막 동기화 ${new Date(sync.lastSync).toLocaleString('ko-KR')}` : ''}`}</T>
                <Row gap={S.sm}>
                  {sync.status === 'needs-auth' || sync.status === 'error'
                    ? <Button style={{ flex: 1 }} kind="primary" title="다시 연결" onPress={connectDrive} />
                    : <Button style={{ flex: 1 }} title="지금 동기화" disabled={sync.status === 'syncing'} onPress={() => void syncNow()} />}
                  <Button kind="danger" title={armOff ? '연결 해제 확인' : '연결 해제'} onPress={() => { if (!armOff) { setArmOff(true); return; } setArmOff(false); disconnectDrive(); }} />
                </Row>
              </>
            ) : (
              <>
                <T k="small">측정 기록, 정밀 로그, 시계 정보와 사진을 내 구글 드라이브의 Tickly 폴더에 저장합니다. 휴대폰을 바꾸거나 다른 기기에서 열어도 기록이 이어집니다. 앱이 만든 파일 말고는 읽지 않습니다.</T>
                <Button kind="primary" icon="cloud" title="구글 드라이브 연결" onPress={connectDrive} />
              </>
            )}
            {sync.message ? <T k="small">{sync.message}</T> : null}
          </Card>
        </Section>
      ) : null}

      <Section title="백업과 내보내기">
        <Card style={{ gap: S.md }}>
          <T k="small">기록은 이 기기에 저장됩니다. 기기를 바꾸기 전에 백업 파일을 저장해 두세요. 불러오면 지금 기록과 합쳐지고, 지워지는 기록은 없습니다.</T>
          <Row gap={S.sm} wrap>
            <Button style={{ flexGrow: 1 }} icon="share" title="백업 파일 저장" onPress={() => void save(`tickly-backup-${stamp()}.json`, exportJson(), 'application/json')} />
            {filePickSupported ? <Button style={{ flexGrow: 1 }} icon="install" title="백업 불러오기" onPress={() => void restoreFile()} /> : null}
          </Row>
          {!filePickSupported ? (
            <>
              <TextInput
                value={importText}
                onChangeText={setImportText}
                placeholder="백업 파일 내용을 붙여 넣기"
                placeholderTextColor={t.faint}
                multiline
                accessibilityLabel="백업 내용"
                style={{ minHeight: 70, backgroundColor: t.surface2, borderRadius: R.sm, borderWidth: 1, borderColor: t.line, padding: 11, color: t.ink, fontFamily: code, fontSize: 12 }}
              />
              <Button title="붙여 넣은 백업 불러오기" disabled={!importText.trim()} onPress={() => { const ok = importJson(importText); setFileMsg(ok ? '기록을 합쳤습니다.' : '백업 형식이 아닙니다.'); if (ok) setImportText(''); }} />
            </>
          ) : null}
          <T k="small" style={{ fontWeight: '600' }}>스프레드시트용 CSV</T>
          <Row gap={S.sm} wrap>
            <Button style={{ flexGrow: 1 }} title="측정 기록" disabled={!data.readings.length} onPress={() => void save(`tickly-readings-${stamp()}.csv`, readingsCsv(data), 'text/csv')} />
            <Button style={{ flexGrow: 1 }} title="정밀 로그" disabled={!data.cycles.length} onPress={() => void save(`tickly-precision-${stamp()}.csv`, precisionCsv(data), 'text/csv')} />
            <Button style={{ flexGrow: 1 }} title="서비스 이력" disabled={!data.watches.some(w => w.services?.length)} onPress={() => void save(`tickly-services-${stamp()}.csv`, servicesCsv(data), 'text/csv')} />
          </Row>
          {fileMsg ? <T k="small">{fileMsg}</T> : null}
        </Card>
      </Section>

      <Section title="전파시계 맞추기 (JJY)">
        <JjyPanel />
      </Section>

      <Section title="측정">
        <Card style={{ gap: S.lg }}>
          <Field label="기본 리프트각 (°)" value={la} keyboardType="decimal-pad" onChangeText={v => { setLa(v); const n = Number(v); if (n >= 30 && n <= 70) patchSettings({ defaultLiftAngle: n }); }} />
          <T k="small">시계 정보에 리프트각이 없을 때 진폭 계산에 씁니다. 대부분의 무브먼트는 49–54°입니다.</T>
          <View style={{ gap: 8 }}>
            <T>기본 측정 길이</T>
            <Row gap={S.sm} wrap>
              {[20, 30, 45].map(s => <Chip key={s} label={`${s}초`} selected={data.settings.standardSeconds === s} onPress={() => patchSettings({ standardSeconds: s })} />)}
            </Row>
            <T>길게 잴 때</T>
            <Row gap={S.sm} wrap>
              {[60, 120].map(s => <Chip key={s} label={`${s}초`} selected={data.settings.longSeconds === s} onPress={() => patchSettings({ longSeconds: s })} />)}
            </Row>
          </View>
        </Card>
      </Section>

      <Section title="AI로 시계 찾기 (선택)">
        <Card style={{ gap: S.md }}>
          <T k="small">시계 사진으로 모델을 찾고 사양을 웹에서 검색하는 기능입니다. 쓰려면 본인의 Anthropic(Claude) API 키가 필요하고, 사용량만큼 Anthropic에 요금이 청구됩니다. 키는 이 기기에만 저장되며, 요청은 기기에서 Anthropic으로 바로 갑니다.</T>
          {aiOpen || data.settings.apiKeySet ? (
            <View style={{ gap: S.md }}>
              <TextInput
                value={key}
                onChangeText={setKey}
                placeholder="API 키 붙여 넣기"
                placeholderTextColor={t.faint}
                autoCapitalize="none"
                autoCorrect={false}
                secureTextEntry
                accessibilityLabel="Anthropic API 키"
                style={{ backgroundColor: t.surface2, borderRadius: R.sm, borderWidth: 1, borderColor: t.line, paddingHorizontal: 11, paddingVertical: 10, color: t.ink, fontFamily: code }}
              />
              <Row gap={S.sm}>
                <Button style={{ flex: 1 }} kind="primary" title="키 저장" onPress={async () => {
                  await setApiKey(key.trim());
                  patchSettings({ apiKeySet: !!key.trim() });
                  setKeyMsg(key.trim() ? '키를 저장했습니다.' : '키를 지웠습니다.');
                }} />
                <Button title="지우기" onPress={async () => { setKey(''); await setApiKey(''); patchSettings({ apiKeySet: false }); setKeyMsg('키를 지웠습니다.'); }} />
              </Row>
              {keyMsg ? <T k="small">{keyMsg}</T> : null}
              <Field label="모델 (바꿀 필요 없음)" value={data.settings.aiModel} onChangeText={v => patchSettings({ aiModel: v.trim() })} autoCapitalize="none" />
              <LinkRowPlain title="키 발급 페이지 열기" url="https://console.anthropic.com/settings/keys" />
            </View>
          ) : (
            <Button title="API 키 입력" onPress={() => setAiOpen(true)} />
          )}
        </Card>
      </Section>

      <Section title="측정 원리와 출처">
        <Card style={{ gap: S.sm }}>
          <T k="small">일오차는 86400 × (공칭 비트 간격 ÷ 측정 비트 간격 − 1)입니다. 진폭은 리프트각 ÷ (2·sin(π·τ/T))로 구하며, τ는 첫 소리부터 마지막 소리까지의 시간, T는 밸런스의 한 주기입니다. 비트에러는 틱과 톡 반주기 차이의 절반입니다.</T>
        </Card>
        <Group>
          {REFS.map(([title, url], i) => <LinkRow key={url} first={i === 0} title={title} url={url} />)}
        </Group>
      </Section>

      <Section title="앱 정보">
        <Group>
          <ListRow first title="처음 안내 다시 보기" onPress={() => patchSettings({ onboarded: false })} />
          <ListRow title="버전" right={Constants.expoConfig?.version ?? '1.0.0'} chevron={false} />
          <LinkRow title="개인정보 처리방침" url={PRIVACY_URL} />
          <LinkRow title="문의와 버그 신고 (GitHub)" url={ISSUES_URL} />
        </Group>
        <T k="small" style={{ paddingHorizontal: 4 }}>휴대폰 마이크로 재는 값은 참고용입니다. 정밀한 판정과 수리는 시계 기술자에게 맡기세요.</T>
      </Section>
    </Screen>
  );
}
