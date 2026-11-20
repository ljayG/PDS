# 인수인계 — 2026-11-20-01

> 새 세션은 이 문서만 읽고 바로 이어서 작업할 수 있어야 합니다.
> 접속 정보·토큰·고객사 내부 정보는 적지 않습니다. (위치만 표기: "별도 관리")

## 1. 한 줄 요약
2026-11-19-02 이후 8개 컴포넌트를 Figma `PDS_v2_leejw` 기준으로 만들어 main에 merge했다(PR #25~#32).
- 컴포넌트: Breadcrumb, Tooltip, Popover, Alert, Spinner, ProgressBar·ProgressCircle, Indicator·Carousel(swiper), StepIndicator
- 지금 브랜치는 `main` 하나뿐이고, PR CI는 모두 성공했다.

## 2. 현재 상태
- 작업 폴더: `D:/workspace/playground/PDS` (Claude 앱 단독 작업)
- 브랜치: `main` 하나(원격·로컬 같음). 작업 브랜치는 모두 merge 후 삭제했다(5개 조건 보고·승인).
- 마지막 커밋: `3da1d41` (Merge PR #32 feat/step-indicator). 이 문서 갱신은 아직 커밋하지 않았다.
- 빌드/테스트
  - PR #25~#32 CI 성공(lint, build, Vercel pds·pds-docs)
  - 로컬에서 `@acme/ui` typecheck, eslint, `turbo run build --filter=web` 통과
- 완료한 것(2026-11-19-02 이후)
  - [x] PR #25 Breadcrumb(`11431:37708`)
    - items는 `{label, href, onClick}`이다. 마지막 항목은 `aria-current` span이다.
    - 5개를 넘으면 home › … › 마지막으로 접고, …을 누르면 펼친다. 경로가 바뀌면 다시 접는다.
    - 줄바꿈하고, 긴 라벨은 말줄임한다.
  - [x] PR #26 Tooltip(`11389:82826`)
    - props: side 4방향 + align, auto flip, dark/light, 지연 없음, Esc로 닫힘.
    - 공용 `floating.ts`(`useFloating`)를 만들었다(top layer `popover="manual"` + fixed 좌표, flip, 가장자리 8 이동).
    - 꼬리는 SVG다. 마크업은 span(p 안에서 쓰기 위해).
    - `@acme/icons`에 `popoverInfo`를 추가했다. "텍스트 + ⓘ" 예시가 있다.
  - [x] PR #27 Popover(`11389:83280`)
    - 구성: title + children + action. 비모달 dialog이고 top/bottom만 지원한다.
    - 포커스 이동과 복귀, 바깥 클릭·focusout·Esc로 닫힘. Tooltip과 위치 계산을 공유한다.
  - [x] PR #28 Alert(`11431:39207`)
    - type: banner/contents/inline. status: info/success/warning/error.
    - error·warning은 `role="alert"`, 나머지는 status다. banner에는 닫기 `onClose`를 고를 수 있다.
    - 토큰 4개 추가: surface danger/success subtler, border danger/success light.
    - `field-message.tsx`의 `StatusIcon`을 공개했고 warning 삼각형을 추가했다.
  - [x] PR #29 Spinner(`11389:79289`)
    - size는 16~48 6단계이고, `role="status"`와 숨긴 label이 있다.
    - 애니메이션은 사용자가 준 참고 로딩바와 같다: 2s 회전, 1.5s 호 늘었다 줄기.
    - 토큰 `element-primary-light`와 `--animate-spinner-*`를 추가했다.
    - 동작 줄이기면 1/4 호가 3s에 한 바퀴 돈다.
  - [x] PR #30 ProgressBar(large/fill)·ProgressCircle(48, 틈 20°)(`11389:81130`)
    - value는 0~100이고, 0.3s 전환이 있다. NaN은 0으로 본다. 기본 이름은 "진행률"이다.
  - [x] PR #31 Indicator·Carousel(`11431:60093`)
    - IndicatorDot: `onSelect`가 있으면 점이 버튼이 된다. count는 가변이다.
    - IndicatorNumber: "현재 / 전체" 형식이다.
    - Carousel: swiper 14.4.0 기반. loop, `arrows`(슬라이드 양옆), `autoplay`(재생·정지 버튼, 넘기면 멈춤), `peek`.
    - `@acme/icons`에 `play`·`stop`을 추가했다.
  - [x] PR #32 StepIndicator(`11431:61813`)
    - type: simple/horizontal/vertical. `current`로 완료·현재·예정을 계산한다.
    - 링·체크·선은 Figma 두께 SVG로 그린다.
    - 단계별 `href`로 링크가 되고, `linkAs`로 라우터 링크를 바꿔 넣을 수 있다. 모양 변화는 없다.
- 진행 중인 것: 없음

## 3. 다음에 할 일 (우선순위 순)
1. 다음 컴포넌트를 받는다(Figma 링크). 남은 후보는 status bar다(이번에 받은 목록 기준).
2. 디자이너에게 전달할 것을 모아 전한다(각 PR 본문에 있음).
   - Alert: 가이드와 디자인이 맞지 않는다(banner 닫기, contents 타입). `infromation` 오타가 있다.
   - Spinner: 모션 정의가 없다.
   - Progress: 선형 영역 이름이 "Spinner"로 잘못 붙어 있다.
   - Indicator: 숫자형 위치·여백 값, 화살표 disabled 정의 없음, swiper_atomic(circle/square/dropdown) 용도.
   - StepIndicator: simple의 선 색·오른쪽 정렬. 가이드의 "현재 굵게, 예정 연하게"가 디자인에 반영되지 않았다. 링크 단계의 시각 피드백이 없다.
   - 토큰: heading 이름이 Figma와 한 단계 어긋난다.
3. 이전 문서에 남은 것(`archive/2026-11-19-02.md` 3번)
   - Figma dark 값 문제 전달
   - 보류한 리뷰 항목(PR #19)
   - 다크모드 Toggle 후속
   - 두 색 아이콘
   - 후속 후보들
4. swiper peer를 선택(`peerDependenciesMeta` optional)으로 바꿀지 검토한다. 지금은 Carousel을 안 쓰는 앱도 설치해야 해서, apps/web에도 설치했다.
5. 전체 로드맵: React 컴포넌트·Storybook → Vue 컴포넌트와 Storybook(Nuxt) → Next·Nuxt 샘플 페이지.

## 4. 결정 사항과 이유
| 결정 | 이유 | 버린 대안 |
|---|---|---|
| Tooltip·Popover 위치는 공용 `floating.ts`(top layer + fixed 좌표, flip, 가장자리 8 이동, 스크롤·리사이즈 재측정) | 두 컴포넌트가 같은 규칙. 외부 라이브러리 없이 | floating-ui 도입 |
| Tooltip·Popover 마크업은 span | 문장(p) 안에 넣으면 div가 DOM nesting 경고 | div |
| Spinner 애니메이션은 사용자가 준 참고 로딩바 키프레임 그대로(트랙 유지) | 사용자: 처음 안은 "너무 정신없다" | 직접 만든 늘었다 줄기 |
| Carousel은 `@acme/ui`에 두고 swiper를 peerDependency로. 쓰는 쪽이 `swiper/css`를 가져온다 | 사용자 선택(Carousel까지 컴포넌트) | Indicator만 두고 swiper는 스토리에서만 |
| Carousel loop 켬, 자동 재생은 옵션. 사용자가 넘기면 멈춤(`disableOnInteraction: true`), 동작 줄이기면 멈춘 채 시작 | 사용자 선택, 검토 반영(swiper 14 기본값은 다시 재생) | |
| `packages/ui/tsconfig.json`의 `paths`로 `react` 타입을 패키지 것(18)으로 고정 | swiper 타입이 루트의 `@types/react` 19를 읽어 JSX 오류 | |
| StepIndicator는 기본 표시 전용, href를 준 단계만 링크(상태 무관, 모양 변화 없음), `linkAs`로 라우터 링크 교체 | 사용자 선택 | 완료 단계만 링크, 밑줄 |
| StepIndicator의 선 1.2·링 1.7은 SVG stroke로(Tailwind에 없는 값) | 사용자 선택(Figma 두께 유지) | 1px로 근사 |
| 이전 결정(다크모드 구조, BottomTabBar, 브랜치 규칙 등) | 유지 | `archive/2026-11-19-02.md` 4번 |

## 5. 막힌 점 / 미해결 이슈
- 문제: 이미 떠 있는 Storybook은 새 파일의 클래스를 만들지 않는다. 새 컴포넌트를 추가하면 Storybook을 다시 띄워야 한다.
  - 사용자 터미널의 Storybook(6007)도 다시 띄워야 한다.
- 문제: Figma `download_assets`는 노드에 따라 조각 SVG가 많이 나온다.
  - 꼬리처럼 특정 노드만 받거나 `defaultFormat: svg`로 받는다.
  - 아이콘 인스턴스 안 벡터는 오프셋이 빠진다. 이때는 `get_metadata`로 위치를 읽어 viewBox로 옮긴다(play·stop).
- 미확인
  - 실제 터치 기기(Carousel 스와이프, Tooltip)
  - 스크린리더 낭독
  - 이번 컴포넌트의 다크 모드 화면
  - OS 동작 줄이기에서 Carousel이 멈춘 채 시작하는지
  - peek에서 슬라이드가 적을 때 loop
  - 포커스가 없는 창에서의 실제 스크롤·포커스 이벤트

## 6. 주의사항
- 건드리면 안 되는 파일·설정
  - `packages/ui/package.json`의 `exports`와 `tsup.config.ts`의 entry: 새 공개 컴포넌트는 둘 다에 추가한다. 내부 조각(`floating.ts`)은 등록하지 않는다.
  - `packages/tokens/theme.css` 끝의 다크 블록 2개는 항상 같은 값이어야 한다. 새 토큰은 `@theme`에 light 값, 두 블록에 Figma `mode`의 dark 값을 넣는다.
  - `packages/ui/tsconfig.json`의 `paths`(react 타입 고정)를 지우면 swiper 타입 오류가 다시 난다.
- 알려진 함정
  - 훅을 쓰는 공개 컴포넌트는 맨 위에 `"use client";`를 둔다(Carousel 있음, Indicator·StepIndicator·ProgressBar·Spinner 없음).
  - swiper 14는 ESM 전용이다. autoplay 기본값이 `disableOnInteraction: false`라서 직접 지정했다.
  - SVG를 flex 자식으로 늘릴 때 기본 높이(150)가 최소 높이로 잡힌다. 부모를 relative로 두고 absolute로 채운다(StepIndicator vertical 선).
  - `includes` 금지, TSDoc에 꺾쇠 괄호 금지, 중첩 삼항 금지(lint).
  - 이 PC에는 `python`이 없다. 셸 편집은 CRLF를 정규화하는 node 스크립트로 한다.
  - 브라우저 확인은 ego-browser를 쓴다(`iframe.html?id=<스토리>&viewMode=story`). 백그라운드 탭은 전환이 멈출 수 있어 스크린샷으로 프레임을 진행시킨다.
  - 한국어 조사: 숫자 뒤 "로/으로"는 끝자리 0·3·6이면 "으로"다(Indicator).
- 작업 규칙(세션 합의, 새 세션에서 다시 확인)
  - 커밋·push·PR·merge·브랜치 삭제·Vercel·설정 변경은 매번 별도로 승인받는다. 원격 main 보호 규칙은 바꾸지 않는다.
  - 브랜치는 merge된 것만, 5개 조건을 확인·보고한 뒤 승인받고 지운다(`--delete-branch` 쓰지 않음).
  - 다운로드(Figma 에셋, 패키지 설치)는 채팅에서 명시적으로 승인받는다.
  - 코드 커밋 전에는 `pre-commit-simplify`(Opus 1개)로 검토한다. Figma 확인은 figma-inspector(Sonnet)로 한다.
  - 판단이 갈리는 동작·API는 구현 전에 묻는다. 미확인 항목은 통과로 쓰지 않는다. CI는 폴링하지 않는다.

## 7. 실행 방법
```bash
# 작업 폴더: D:/workspace/playground/PDS (.nvmrc = 26)
pnpm install
# Storybook: Claude 앱에서는 preview_start("storybook"), 터미널에서는
pnpm --filter docs dev
# 검증 (자동 테스트 없음)
pnpm --filter @acme/ui typecheck
pnpm lint
pnpm turbo run build --filter=web
```

## 8. 관련 파일
- `packages/ui/src/floating.ts` — Tooltip·Popover 공용 위치 계산(내부)
- `packages/ui/src/breadcrumb.tsx`, `tooltip.tsx`, `popover.tsx`, `alert.tsx`, `spinner.tsx`, `progress-bar.tsx` — 이번 컴포넌트
- `packages/ui/src/indicator.tsx`, `carousel.tsx`, `step-indicator.tsx` — 인디케이터 계열
- `packages/ui/src/field-message.tsx` — `StatusIcon` 공개(Alert가 사용)
- `packages/tokens/theme.css` — 추가 토큰(status subtler·light, `element-primary-light`, spinner 키프레임)
- `packages/icons/src/index.ts` — `popoverInfo`, `play`, `stop` 추가
- `apps/docs/.storybook/preview.ts` — `swiper/css` 가져옴
- `docs/handoff/archive/2026-11-19-02.md` — 직전 인수인계
- 관련 링크
  - Figma `PDS_v2_leejw`(fileKey `jaF0jPAMqPXRfNNIAOSwgb`, 주소는 별도 관리)
  - 노드: Breadcrumb `11431:37708`, Tooltip `11389:82826`, Popover `11389:83280`, Alert `11431:39207`, Spinner `11389:79289`, Progress `11389:81130`, Indicator `11431:60093`, Step indicator `11431:61813`
  - GitHub `origin`(Private), PR #25~#32

## 9. 새 세션 시작 지시문
> `D:/workspace/playground/PDS`에서 docs/handoff/CURRENT.md를 읽고 현재 상태를 짧게 요약해 확인받아. 현재 브랜치와 미커밋 변경, `main`이 `origin/main`과 같은지 확인해. "3. 다음에 할 일"은 사용자가 고른 것부터 진행하고, 커밋·push·PR·merge·브랜치 삭제·Vercel 작업은 승인 없이 하지 마.
