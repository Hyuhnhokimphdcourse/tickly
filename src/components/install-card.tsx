import { View } from 'react-native';

import { Icon } from '@/components/icons';
import { Button, Card, Row, T } from '@/components/ui';
import { promptInstall, pwaSupported, useInstallState } from '@/lib/pwa';
import { S, useT } from '@/theme';

/** How to put the web app on the home screen. Hidden once it runs installed (or in the native app). */
export function InstallCard({ compact }: { compact?: boolean }) {
  const t = useT();
  const s = useInstallState();
  if (!pwaSupported || s.standalone) return null;
  return (
    <Card style={{ gap: S.md }}>
      <Row gap={S.md} style={{ alignItems: 'flex-start' }}>
        <View style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: t.accentSoft, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="install" size={20} color={t.accent} />
        </View>
        <View style={{ flex: 1, gap: 4 }}>
          <T k="h3">홈 화면에 설치</T>
          <T k="small">
            {s.ios
              ? '공유 버튼을 누르고 「홈 화면에 추가」를 고르세요. 사파리와 크롬 모두 됩니다. 설치하면 전체 화면으로 열리고, 인터넷이 없어도 측정할 수 있습니다.'
              : '설치하면 앱처럼 전체 화면으로 열리고, 인터넷이 없어도 측정할 수 있습니다.'}
          </T>
          {!compact ? (
            <T k="small">설치한 앱은 브라우저와 저장 공간이 따로입니다. 설치 후 구글 드라이브를 한 번 연결하면 지금까지의 기록을 가져옵니다.</T>
          ) : null}
        </View>
      </Row>
      {s.canPrompt ? <Button kind="primary" icon="install" title="설치" onPress={() => void promptInstall()} /> : null}
    </Card>
  );
}
