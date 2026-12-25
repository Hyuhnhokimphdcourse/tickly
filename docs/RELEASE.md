# iOS 출시 가이드 (Windows, Mac 없이)

Tickly iOS 앱을 Windows PC와 iPhone만으로 빌드하고 TestFlight와 App Store에 올리는 순서입니다. 빌드와 서명은 Expo의 클라우드 서비스(EAS)가 Mac에서 대신 처리합니다. 명령은 모두 프로젝트 폴더에서 PowerShell로 실행합니다.

App Store에 넣을 문구와 스크린샷 계획은 [`docs/store-listing.md`](store-listing.md), 개인정보 처리방침은 `public/privacy.html`(배포 후 https://hyuhnhokimphdcourse.github.io/tickly/privacy.html)에 있습니다.

## 웹 버전과 iOS 앱의 차이

같은 코드에서 두 가지가 만들어집니다. 기능 대부분은 같고, 아래만 다릅니다.

| | 웹 버전 (GitHub Pages, iPhone Chrome/Safari) | iOS 앱 (EAS 빌드, TestFlight/App Store) |
|---|---|---|
| 설치 | 브라우저에서 열고 홈 화면에 추가 | TestFlight 또는 App Store |
| 마이크 | `getUserMedia` (자동 음량 조절·잡음 제거 끔) | 네이티브 모듈 `modules/tick-mic` (AVAudioEngine, `.measurement` 모드, 아래쪽 마이크, 자동 음량 조절·음성 처리 없음) |
| 저장 | 브라우저 저장소 | 기기 저장소 (AsyncStorage, 사진은 앱 폴더) |
| 다른 기기로 옮기기 | 내 구글 드라이브 동기화(`drive.file`), 백업 파일 | 백업 파일(JSON) 저장·불러오기 (드라이브는 아직 없음) |
| JJY 전파 송출(전파시계 맞추기) | 지원 | 아직 없음 |
| 녹음 파일 측정, 진단용 WAV 저장 | 지원 | 아직 없음 |
| AI 식별 | 내 Anthropic API 키 (브라우저 저장소) | 내 Anthropic API 키 (iOS 키체인) |

## 1. 준비물

1. **Apple Developer Program 가입** (연 US$99, 원화 금액은 가입 화면 기준)
   - iPhone에서 App Store의 **Apple Developer** 앱을 받아 가입하는 방법이 가장 간단합니다(신분 확인을 앱에서 바로 처리). 웹은 https://developer.apple.com/programs/enroll/ 입니다.
   - 이중 인증이 켜진 Apple ID가 필요합니다. 승인까지 몇 시간에서 며칠이 걸릴 수 있습니다.
   - 개인으로 가입하면 App Store의 판매자 이름에 본인 실명이 표시됩니다.
   - 무료 앱만 낼 것이므로 유료 앱 계약, 세금, 은행 정보는 필요 없습니다.
2. **Expo 계정** (무료): https://expo.dev/signup
3. Windows에 **Node.js LTS**(22 이상, https://nodejs.org)와 **Git**(https://git-scm.com)
4. iPhone에 **TestFlight** 앱 (App Store)

```powershell
git clone https://github.com/Hyuhnhokimphdcourse/tickly.git
cd tickly
npm ci
```

## 2. EAS 프로젝트 연결 (한 번만)

```powershell
npx eas-cli@latest login
npx eas-cli@latest init
```

- `init`은 Expo 서버에 프로젝트를 만들고 `app.json`에 `extra.eas.projectId`(경우에 따라 `owner`도)를 써 넣습니다. 이 변경을 커밋해 두세요.
- `eas.json`은 이미 준비돼 있습니다.

| 프로필 | 용도 |
|---|---|
| `production` | App Store/TestFlight용. 빌드 번호는 EAS 서버가 자동으로 올립니다(`cli.appVersionSource: "remote"`, `autoIncrement: true`) |
| `preview` | 등록한 iPhone에 바로 설치하는 내부 배포(ad hoc) |
| `development` | 개발용 빌드. 쓰려면 먼저 `npx expo install expo-dev-client` 가 필요합니다(현재 미설치) |

- 사용자에게 보이는 버전(`CFBundleShortVersionString`)은 `app.json`의 `version`(현재 `1.0.0`)에서 옵니다. App Store에 새 버전을 낼 때마다 이 값을 올립니다(예: `1.0.1`). 빌드 번호는 손대지 않습니다.

## 3. 프로덕션 빌드

빌드 전에 변경 사항을 커밋해 두면 EAS가 묻지 않고 진행합니다.

```powershell
npx eas-cli@latest build -p ios --profile production
```

처음에는 다음을 묻습니다. 모두 기본값(예)으로 진행하면 됩니다.

1. Apple 계정 로그인 여부 → 예. Apple ID, 암호, 이중 인증 코드를 입력합니다.
2. 팀 선택(팀이 여러 개일 때).
3. 번들 ID `com.hyunhokim.tickly` 등록 → EAS가 Apple Developer 포털에 자동 등록합니다.
4. 배포 인증서(Distribution Certificate)와 프로비저닝 프로필 생성 → 예. EAS가 만들어 서버에 보관하고 다음 빌드부터 재사용합니다(Mac의 키체인이 필요 없습니다).

- 빌드는 Expo의 클라우드 Mac에서 돌고, 무료 플랜은 대기열이 길 수 있습니다. 진행 상황과 로그는 터미널에 나오는 링크(expo.dev)에서 봅니다.
- 끝나면 `.ipa`가 만들어집니다. 수출 규정 질문은 `app.json`에 `ITSAppUsesNonExemptEncryption: false`를 넣어 두었기 때문에 나오지 않습니다.

## 4. App Store Connect에 앱 만들기

첫 빌드가 번들 ID를 등록한 뒤에 합니다. `eas submit`이 앱이 없으면 자동으로 만들어 주기도 하지만, 이름과 기본 언어를 직접 정하려면 먼저 만들어 두는 편이 낫습니다.

1. https://appstoreconnect.apple.com → 앱 → `+` → 신규 앱
2. 플랫폼 iOS, 이름 `Tickly - 시계 타임그래퍼`(이미 있으면 `store-listing.md`의 대안), 기본 언어 **한국어**, 번들 ID `com.hyunhokim.tickly`, SKU `tickly-ios`, 사용자 액세스 전체

`eas submit`이 대신 만들게 둘 경우 이름은 `app.json`의 `name`("Tickly"), 기본 언어는 영어(미국)로 만들어집니다. "Tickly"가 이미 쓰이는 이름이면 실패하는데, 그때는 위처럼 직접 만들거나 `eas.json`의 `submit.production.ios`에 `"appName": "Tickly - 시계 타임그래퍼"`를 넣고 다시 실행합니다. 기본 언어는 나중에 앱 정보에서 바꿀 수 있습니다.

## 5. 제출 (TestFlight 업로드)

```powershell
npx eas-cli@latest submit -p ios --latest
```

- `--latest`는 방금 끝난 프로덕션 빌드를 올립니다.
- 처음에는 Apple ID 로그인을 다시 묻고, App Store Connect API 키를 만들지 묻습니다 → 예. 키는 EAS에 보관돼 다음 제출부터 로그인 없이 진행됩니다.
- `eas.json`의 `submit.production.ios`는 일부러 비워 두었습니다(필수 값이 없어 자리표시자를 넣지 않았습니다). 첫 제출이 끝난 뒤 App Store Connect → 앱 정보 → 일반 정보의 **Apple ID**(숫자)를 `"ascAppId": "1234567890"`처럼 넣어 두면 앱을 찾는 단계를 건너뜁니다.
- 빌드와 제출을 한 번에 하려면 `npx eas-cli@latest build -p ios --profile production --auto-submit`.

## 6. TestFlight로 iPhone에 설치

1. 업로드 후 Apple의 처리에 보통 수 분에서 30분쯤 걸리고, 끝나면 메일이 옵니다.
2. App Store Connect → 앱 → TestFlight → 내부 테스트 → 그룹을 만들고(예: "나") 본인 Apple ID를 테스터로 추가, 빌드를 그룹에 넣습니다.
3. iPhone의 TestFlight 앱에 같은 Apple ID로 로그인하면 Tickly가 보입니다 → 설치.

내부 테스트는 심사가 없고, 각 빌드는 90일 뒤 만료됩니다. "규정 준수 정보 누락" 경고는 암호화 키를 넣어 두어서 나오지 않습니다.

## 7. 더 빠른 내부 테스트: preview 빌드 (선택)

TestFlight 처리 시간을 건너뛰고 등록한 기기에 바로 설치하는 방법입니다.

```powershell
npx eas-cli@latest device:create
npx eas-cli@latest build -p ios --profile preview
```

1. `device:create`에서 웹사이트 방식을 고르면 링크와 QR 코드가 나옵니다. iPhone의 Safari로 열어 프로필을 설치하면 기기의 UDID가 등록됩니다.
2. 그다음 preview 빌드를 하면 등록된 기기가 들어간 ad hoc 프로필로 서명됩니다. 빌드 페이지의 링크나 QR을 iPhone에서 열어 설치합니다.
3. iOS 16 이상은 **설정 → 개인정보 보호 및 보안 → 개발자 모드**를 켜야 실행됩니다(재시동 필요).
4. 기기를 나중에 추가하면 다시 빌드해야 그 기기에 설치됩니다.

## 8. App Store Connect 입력값

### 앱 정보와 가격
- 카테고리: 유틸리티 (보조 카테고리는 선택, 라이프스타일)
- 가격: 무료, 판매 국가: 원하는 국가
- 콘텐츠 권한(제3자 콘텐츠): 아니요. 사양은 사실 수치와 출처 링크만 표시합니다.
- 버전 정보, 스크린샷, 심사 메모: `docs/store-listing.md` 그대로

### 앱 개인정보 (개인정보 보호 "영양 성분표")
**데이터를 수집하지 않음**으로 답합니다. 근거:

- Apple의 정의에서 "수집"은 데이터를 기기 밖으로 보내 개발자나 개발자가 앱에 넣은 제3자 파트너(분석·광고 SDK 등)가 실시간 처리에 필요한 시간보다 오래 접근할 수 있게 하는 것입니다.
- Tickly에는 개발자 서버, 계정, 분석·광고·크래시 리포트 SDK가 없습니다. 기록, 사진, 설정은 기기에만 저장됩니다.
- 마이크 소리는 기기 안에서 실시간으로 분석하고 저장·전송하지 않습니다. 사진은 사용자가 고른 것만 기기에 저장합니다. 둘 다 "기기에서만 처리"라서 수집이 아닙니다.
- 구글 드라이브 동기화는 웹 버전에만 있습니다(iOS 빌드에는 들어 있지 않음). 웹에서도 사용자 본인의 드라이브에 `drive.file` 권한으로 파일 하나를 쓸 뿐, 개발자에게 오는 데이터는 없습니다.
- AI 기능은 선택 사항이며, 사용자가 자기 Anthropic API 키를 넣고 직접 실행할 때만 사진·텍스트가 기기에서 Anthropic으로 바로 갑니다. 사용자가 자기 메일 서버로 메일을 보내는 메일 앱처럼, 데이터는 사용자 본인의 계정으로 가고 개발자와 그 파트너는 접근하지 못합니다. 추적이나 광고에 쓰이지 않습니다.
- 더 보수적으로 답하고 싶다면 "사진 또는 비디오"와 "기타 사용자 콘텐츠"를 "앱 기능 / 사용자와 연결되지 않음 / 추적에 사용 안 함"으로 신고해도 됩니다. 이 경우에도 개인정보 처리방침의 내용과 맞습니다.
- 앱의 개인정보 매니페스트(`PrivacyInfo.xcprivacy`)는 `app.json`의 `ios.privacyManifests`에서 만들어집니다: 추적 없음, 추적 도메인 없음, 수집 데이터 없음, 필수 사유 API는 React Native·Expo가 쓰는 네 가지(UserDefaults CA92.1, 파일 타임스탬프 C617.1, 시스템 부팅 시간 35F9.1, 디스크 공간 E174.1). 빌드할 때 각 라이브러리의 매니페스트도 합쳐집니다.

### 수출 규정 준수 (암호화)
- `app.json`의 `ios.infoPlist.ITSAppUsesNonExemptEncryption: false`로 "면제 대상이 아닌 암호화를 쓰지 않음"을 선언했습니다. Tickly는 iOS가 제공하는 HTTPS(TLS)와 키체인만 쓰고 자체 암호화가 없어서, 빌드마다 묻는 질문이 생략됩니다.
- 만약 묻는 화면이 나오면 "표준 암호화만 사용(운영체제 제공)" 쪽으로 답합니다.

### 연령 등급
설문의 모든 항목(폭력, 성적 내용, 비속어, 공포, 도박, 의료 정보, 무제한 웹 접근, 사용자 간 소통, 사용자 생성 콘텐츠 공유, 광고 등)에 "없음/아니요"로 답하면 **4+**가 됩니다. 출처 링크는 앱 안 브라우저가 아니라 Safari로 열리므로 "무제한 웹 접근"이 아닙니다.

### URL
- 지원 URL: https://github.com/Hyuhnhokimphdcourse/tickly/issues
- 개인정보 처리방침 URL: https://hyuhnhokimphdcourse.github.io/tickly/privacy.html
  - `public/privacy.html`이 `main`에 푸시되면 웹 배포와 함께 올라갑니다. 제출 전에 브라우저로 열리는지 확인하세요.

### EU 디지털 서비스법(DSA) 거래자 상태
App Store Connect의 비즈니스(계약) 메뉴에서 거래자 여부를 신고해야 EU 스토어에 배포됩니다. 개인 무료 앱이면 보통 "거래자 아님"을 고릅니다. EU에 내지 않을 거면 판매 국가에서 빼도 됩니다.

### 심사 제출
1. App Store 탭 → 1.0 버전: 설명, 키워드, 스크린샷, 지원 URL 입력
2. 빌드 선택(TestFlight에 올라간 빌드)
3. 앱 개인정보, 연령 등급, 가격 확인
4. 심사 정보: 로그인 없음(데모 계정 비움), 메모는 `store-listing.md`의 심사 메모
5. 심사에 추가 → 제출. 결과는 메일과 App Store Connect로 옵니다.

## 9. 업데이트 출시

1. `app.json`의 `version`을 올립니다(예: `1.0.0` → `1.0.1`).
2. `npx eas-cli@latest build -p ios --profile production --auto-submit`
3. App Store Connect에서 새 버전을 만들고 "이번 버전의 새로운 기능"을 쓴 뒤 빌드를 골라 제출합니다.

## 10. 빌드가 실패하면

- 빌드 페이지의 단계별 로그를 봅니다. Swift 마이크 모듈(`modules/tick-mic/ios/TickMicModule.swift`)은 Windows에서 컴파일해 볼 수 없어서 첫 EAS 빌드가 실제 첫 컴파일입니다. 오류가 있으면 **Run fastlane** 또는 **Xcode build** 단계에서 `TickMicModule.swift`가 들어간 줄을 찾아 그 주변 로그를 통째로 복사해 두세요.
- **Install pods** 단계 실패는 대개 의존성 버전 문제입니다. 로컬에서 `npx expo-doctor`를 먼저 돌려 봅니다.
- 인증서·프로필 문제는 `npx eas-cli@latest credentials -p ios`에서 확인하거나 다시 만듭니다.
- 업로드 후 Apple이 보내는 경고 메일(ITMS-…)에서 자주 나오는 것과 상태:
  - 권한 문구 누락(ITMS-90683): 마이크·카메라·사진 문구가 `app.json`에 있습니다.
  - 개인정보 매니페스트(ITMS-91053): `ios.privacyManifests`와 라이브러리 매니페스트로 처리됩니다.
  - 아이콘 투명도(ITMS-90717): `assets/brand/icon-1024.png`는 알파 채널이 없습니다.

## 참고 문서

- Expo — EAS Build 소개: https://docs.expo.dev/build/introduction/
- Expo — 첫 빌드 만들기: https://docs.expo.dev/build/setup/
- Expo — iOS 제출(EAS Submit): https://docs.expo.dev/submit/ios/
- Expo — 앱 버전 관리(원격 버전, 자동 증가): https://docs.expo.dev/build-reference/app-versions/
- Expo — 내부 배포(ad hoc, 기기 등록): https://docs.expo.dev/build/internal-distribution/
- Expo — eas.json 설정: https://docs.expo.dev/eas/json/
- Expo — Apple 개인정보 매니페스트: https://docs.expo.dev/guides/apple-privacy/
- Expo — Expo Modules API(네이티브 모듈): https://docs.expo.dev/modules/module-api/
- Apple — Developer Program 가입: https://developer.apple.com/programs/enroll/
- Apple — App Store Connect 도움말: https://developer.apple.com/help/app-store-connect/
- Apple — TestFlight 개요: https://developer.apple.com/help/app-store-connect/test-a-beta-version/testflight-overview/
- Apple — 스크린샷 사양: https://developer.apple.com/help/app-store-connect/reference/screenshot-specifications/
- Apple — 앱 개인정보 세부 정보: https://developer.apple.com/app-store/app-privacy-details/
- Apple — 개인정보 매니페스트 파일: https://developer.apple.com/documentation/bundleresources/privacy_manifest_files
- Apple — 필수 사유 API 선언: https://developer.apple.com/documentation/bundleresources/privacy_manifest_files/describing_use_of_required_reason_api
- Apple — 암호화 수출 규정 준수: https://developer.apple.com/documentation/security/complying_with_encryption_export_regulations
- Apple — App Store 심사 지침: https://developer.apple.com/app-store/review/guidelines/
