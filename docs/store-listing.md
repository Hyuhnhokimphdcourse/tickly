# App Store 등록 정보 (Tickly 1.0.0)

App Store Connect에 그대로 붙여 넣을 수 있게 정리한 메타데이터입니다. 글자 수는 이 문서를 만들 때 스크립트로 셌습니다(공백·줄바꿈 포함, 줄바꿈은 1자). 앱이 실제로 하는 기능만 적었고, 다른 앱 이름이나 인증 표현, 이모지는 넣지 않았습니다.

## 공통 항목

| 항목 | 값 |
|---|---|
| 기본 언어 | 한국어 (앱 화면이 한국어뿐이므로). 영어는 추가 현지화로 등록 |
| 번들 ID | `com.hyunhokim.tickly` |
| SKU | `tickly-ios` (App Store Connect 내부용, 아무 고유 문자열이나 가능) |
| 기본 카테고리 | 유틸리티 (Utilities) |
| 보조 카테고리 | 선택 사항. 넣는다면 라이프스타일 (Lifestyle) |
| 가격 | 무료, 앱 내 구입 없음 |
| 지원 URL | https://github.com/Hyuhnhokimphdcourse/tickly/issues |
| 개인정보 처리방침 URL | https://hyuhnhokimphdcourse.github.io/tickly/privacy.html |
| 마케팅 URL (선택) | https://hyuhnhokimphdcourse.github.io/tickly/ |
| 저작권 | `2026 <판매자 이름>` (개발자 계정의 판매자 이름과 같게) |
| 연령 등급 | 4+ (설문 전 항목 "없음/아니요", 자세한 내용은 `docs/RELEASE.md`) |
| 앱 개인정보 | 데이터를 수집하지 않음 (근거는 `docs/RELEASE.md`) |

앱 이름은 App Store 전체에서 겹치면 안 됩니다. 아래 이름이 이미 쓰이고 있다고 나오면 다음 순서로 바꿔 보세요: `Tickly 틱클리 - 시계 타임그래퍼`, `Tickly: 기계식 시계 일오차`, `Tickly Timegrapher` (모두 30자 이내). 홈 화면에 보이는 이름은 `app.json`의 `name`("Tickly")이라 스토어 이름과 달라도 됩니다.

## 한국어 (기본 언어)

**이름** (17자 / 한도 30자)

```text
Tickly - 시계 타임그래퍼
```

**부제** (21자 / 한도 30자)

```text
일오차·비트에러·진폭 측정과 시계 기록
```

**프로모션 텍스트** (90자 / 한도 170자)

```text
아이폰 마이크로 기계식 시계의 일오차·비트에러·진폭을 재고, 자세별 차이와 실제 착용 정확도, 서비스 이력까지 한곳에 기록하세요. 계정 없이 기기에만 저장됩니다.
```

**키워드** (41자 / 한도 100자, UTF-8 99바이트)

```text
기계식,오토매틱,무브먼트,정확도,오버홀,손목시계,컬렉션,칼리버,BPH,쿼츠
```

**설명** (1104자 / 한도 4000자)

```text
Tickly는 아이폰 마이크로 기계식 시계의 소리를 듣고 일오차, 비트에러, 진폭을 재는 타임그래퍼입니다. 측정 결과는 시계별로 쌓이고, 컬렉션, 정밀 로그, 서비스 이력과 함께 관리됩니다.

타임그래퍼
- 일오차(초/일), 비트에러(ms), 진폭(°)을 실시간으로 표시
- 진동수(BPH) 자동 감지(12,000–72,000), 직접 고르기도 가능
- 종이 테이프처럼 흐르는 타이밍 다이어그램으로 틱·톡 패턴 확인
- 다이얼 위·아래, 크라운 위·아래·왼쪽·오른쪽 6가지 자세를 태그하고 자세별 일오차와 편차 비교
- 측정용 마이크 설정: 자동 음량 조절과 음성 처리를 끄고 아래쪽 마이크로 측정

정밀 로그
- 기준 시계에 맞춰 초침이 12를 지날 때 탭하면 실제 착용 중 일오차를 계산
- 여러 번 기록한 값을 회귀선으로 맞춰 날마다의 흔들림을 줄임
- 쿼츠 시계는 월 오차(초/월)로 표시

컬렉션
- 사진과 함께 시계를 등록하고 브랜드, 모델, 칼리버, 진동수, 리프트각, 파워리저브를 정리
- 일부 모델과 칼리버는 출처가 표시된 사양을 내장
- 시계별 측정 기록, 일오차 추이, 자세별 결과를 한 화면에서 확인

진단과 서비스
- 측정값을 사양과 비교해 사양 이내, 조정, 점검, 오버홀 같은 힌트를 출처와 함께 표시
- 오버홀과 배터리 교체 같은 서비스 이력, 다음 오버홀 권장 시기 관리

기록
- 어떤 시계를 언제 찼는지 남기는 착용 캘린더
- 할 일 목록과 7일 요약

백업과 내보내기
- 백업 파일(JSON)로 저장하고 다른 기기에서 불러오기
- 측정 기록, 정밀 로그, 서비스 이력을 CSV로 내보내기
- 웹 버전(브라우저)에서는 내 구글 드라이브로 백업과 동기화 가능

개인정보
- 계정이 필요 없고, 기록은 기기에만 저장됩니다.
- 마이크 소리는 기기 안에서 실시간으로 분석하며 저장하거나 전송하지 않습니다.
- 광고와 추적이 없습니다.

알아 두세요
- 휴대폰 오디오 클럭의 오차가 측정 일오차에 더해질 수 있습니다(1ppm은 약 0.09초/일). 실제 착용 정확도는 정밀 로그로 확인하세요.
- 조용한 곳에서 시계를 휴대폰 아래쪽 마이크 가까이에 두면 가장 잘 잡힙니다.
- 진단은 참고용 안내이며 시계 수리 전문가의 점검을 대신하지 않습니다.
```

**이번 버전의 새로운 기능** (84자 / 한도 4000자)

```text
첫 버전입니다. 타임그래퍼(일오차·비트에러·진폭), 정밀 로그, 컬렉션, 진단과 서비스 이력, 착용 캘린더, 백업 파일과 CSV 내보내기를 담았습니다.
```

키워드 메모: 이름과 부제에 이미 있는 단어(시계, 타임그래퍼, 일오차, 비트에러, 진폭, 측정, 기록)는 App Store가 따로 색인하므로 키워드에서 뺐습니다. App Store Connect가 키워드 길이를 바이트로 세는 경우에도 넘지 않도록 100바이트 이하로 맞췄습니다. 쉼표 뒤에는 띄어쓰기를 넣지 않습니다.

## English (추가 현지화)

**이름** (26자 / 한도 30자)

```text
Tickly - Watch Timegrapher
```

**부제** (28자 / 한도 30자)

```text
Rate, beat error & amplitude
```

**프로모션 텍스트** (163자 / 한도 170자)

```text
Measure a mechanical watch's rate, beat error and amplitude with your iPhone's microphone, then keep positions, on-wrist accuracy and service history in one place.
```

**키워드** (98자 / 한도 100자, UTF-8 98바이트)

```text
mechanical,automatic,accuracy,movement,overhaul,collection,precision,caliber,BPH,quartz,wristwatch
```

**설명** (2175자 / 한도 4000자)

```text
Tickly turns your iPhone into an acoustic timegrapher for mechanical watches. It listens to the ticks through the microphone, shows rate, beat error and amplitude, and keeps every result with your collection, precision log and service history.

The app's interface is in Korean.

TIMEGRAPHER
- Live rate (s/d), beat error (ms) and amplitude (°)
- Automatic beat-rate detection (12,000–72,000 BPH), or choose it yourself
- Paper-tape timing diagram showing the tick and tock pattern
- Tag six positions (dial up/down, crown up/down/left/right) and compare rate and spread between them
- Measurement microphone settings: automatic gain control and voice processing are off, and the bottom microphone is used

PRECISION LOG
- Tap as the seconds hand passes 12 against a reference clock to get the real on-wrist rate
- Repeated taps are fitted with a regression line to smooth day-to-day noise
- Quartz watches are shown in seconds per month

COLLECTION
- Add watches with photos and keep brand, model, caliber, beat rate, lift angle and power reserve together
- Built-in specifications, with sources, for some models and calibers
- Each watch shows its readings, rate trend and results by position

DIAGNOSIS AND SERVICE
- Compares readings with the specification and gives hints (within spec, regulation, check, overhaul), each with its source
- Service history and the next recommended overhaul date

LOG
- Wear calendar of which watch you wore and when
- To-do list and a 7-day summary

BACKUP AND EXPORT
- Save a backup file (JSON) and restore it on another device
- Export readings, precision logs and service history as CSV
- The web version (in a browser) can also back up and sync to your own Google Drive

PRIVACY
- No account; your records stay on your device
- Microphone audio is analysed on the device in real time and is not stored or sent
- No ads, no tracking

GOOD TO KNOW
- The phone's audio clock error adds to the measured rate (1 ppm is about 0.09 s/d). Use the precision log for real-world accuracy.
- Measure in a quiet place with the watch close to the bottom of the phone.
- Diagnosis hints are guidance and do not replace an inspection by a watchmaker.
```

**이번 버전의 새로운 기능** (158자 / 한도 4000자)

```text
First release: timegrapher (rate, beat error, amplitude), precision log, collection, diagnosis and service history, wear calendar, backup file and CSV export.
```

영어 설명 첫머리에 "The app's interface is in Korean."을 넣었습니다. 영어권 사용자가 받기 전에 화면 언어를 알 수 있어야 리뷰와 환불 문제가 줄어듭니다.

## 스크린샷 계획

필요한 크기 (세로):

| 디스플레이 | 픽셀 | 대표 기종 |
|---|---|---|
| 6.9인치 | 1320 × 2868 | iPhone 16 Pro Max 등 |
| 6.5인치 | 1242 × 2688 | iPhone 11 Pro Max, XS Max 등 |

App Store Connect는 큰 화면 한 세트를 받아 작은 기기에 줄여 보여 주므로 6.9인치 세트가 핵심입니다. 6.5인치 칸이 필수로 표시되면 같은 장면을 1242 × 2688로 만들어 올립니다. 한 언어당 최대 10장, 아래 6장을 권합니다.

| 순서 | 화면 | 보여 줄 상태 | 캡션 (한국어) | Caption (English) |
|---|---|---|---|---|
| 1 | 측정 | 측정 고정(locked) 상태, 일오차·비트에러·진폭과 레귤레이터 눈금이 보이게 | 마이크로 재는 일오차·비트에러·진폭 | Rate, beat error and amplitude from the mic |
| 2 | 측정 (다이어그램) | 종이 테이프 타이밍 다이어그램이 몇 줄 쌓인 상태 | 종이 테이프처럼 흐르는 타이밍 다이어그램 | A paper-tape timing diagram |
| 3 | 시계 상세 (자세) | 6가지 자세 결과와 편차 | 6가지 자세별 일오차와 편차 | Six positions and their spread |
| 4 | 시계 상세 (진단·서비스) | 진단 힌트와 출처, 서비스 이력, 다음 오버홀 시기 | 출처가 있는 진단과 서비스 이력 | Diagnosis with sources and service history |
| 5 | 정밀 로그 | 탭 기록 여러 개와 회귀선, 사양 범위 | 기준 시계로 재는 실제 착용 정확도 | Real on-wrist accuracy against a reference clock |
| 6 | 기록 | 착용 캘린더 히트맵, 할 일, 7일 요약 | 착용 캘린더와 7일 요약 | Wear calendar and 7-day summary |

만드는 방법 (Mac 없이):

1. TestFlight로 받은 앱을 iPhone에서 실제 시계와 예시 데이터로 채운 뒤, 측면 버튼과 볼륨 올리기 버튼을 함께 눌러 캡처합니다. 개인 정보(이메일, 실명)가 보이지 않게 합니다.
2. 캡처를 PC로 옮겨 정확한 픽셀 크기로 맞춥니다. 화면비가 아주 조금 다르면(예: 6.1인치 기종 1179 × 2556) 늘리지 말고, 같은 배경색으로 위아래를 채운 뒤 1320 × 2868로 맞춥니다. 캡션을 넣을 때도 앱 화면 자체는 가리지 않습니다.
3. 상태 막대는 시계 9:41, 배터리 가득, 알림 없음 상태가 깔끔합니다(필수는 아님).
4. 레이아웃 초안은 웹 버전을 Chrome 개발자 도구의 기기 모드(440 × 956, 배율 3 = 1320 × 2868 / 414 × 896, 배율 3 = 1242 × 2688)로 미리 볼 수 있습니다. 다만 제출용 스크린샷은 iOS 앱 화면이어야 합니다(웹 전용 설치 안내나 드라이브 화면이 들어가지 않게).

## 심사 메모 (App Review Information → 메모)

로그인이 없으므로 데모 계정은 비워 둡니다. 아래 내용을 메모 칸에 붙여 넣습니다.

```text
Tickly is an acoustic timegrapher for mechanical watches. No account or login is needed, and all data stays on the device.

How to test:
1. Measure tab: tap the start button and allow microphone access. The app analyses watch ticks in real time (nothing is recorded or uploaded). Without a mechanical watch, play a ticking watch sound (for example a 28,800 BPH tick video) on another device next to the bottom of the iPhone; the rate, beat error and amplitude will appear when the signal locks.
2. Collection tab: add a watch with a photo (camera or photo library is used only for the photo you pick).
3. Precision log, service history, wear calendar, backup file and CSV export work without any hardware.

The AI identification feature is optional and works only with the user's own Anthropic API key entered in Settings; every core feature works without it.
The app's interface is in Korean.
```

(메모 893자 / 한도 4000자)
