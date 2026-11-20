# 인수인계 — 2026-11-20-02

> 새 세션은 이 문서만 읽고 바로 이어서 작업할 수 있어야 합니다.
> 접속 정보·토큰·고객사 내부 정보는 적지 않습니다. (위치만 표기: "별도 관리")

## 1. 한 줄 요약
2026-11-20-01 이후 세 가지를 main에 반영했다. 지금 브랜치는 `main` 하나뿐이다.
- Card Figma 샘플 스토리 추가
- Select 드롭다운 스크롤 개선(PR #33): 스크롤해도 닫히지 않고 흔들림 없이 트리거를 따라간다.
- Tabs·TagList sticky 고정(PR #34)

## 2. 현재 상태
- 작업 폴더: `D:/workspace/playground/PDS`
  - Claude 앱 메인 세션에서 작업한다.
  - Card와 sticky 작업은 별도 세션이 같은 폴더에서 했다.
- 브랜치: `main` 하나(원격·로컬 같음). 작업 브랜치는 모두 merge한 뒤 삭제했다.
- 마지막 커밋: `8064e3e` (Merge PR #34 feat/sticky-tabs-taglist). 이 문서 갱신은 아직 커밋하지 않았다.
- 빌드/테스트
  - PR #33, #34 CI 성공(lint, build, Vercel 3개)
  - 로컬에서 `@acme/ui` tsc와 eslint 통과
- 완료한 것(2026-11-20-01 이후)
  - [x] `ae83c4a` Card Figma 샘플(`11431:48821`)
    - `card-samples.stories.tsx`(Samples/Card)에 스토리 4개를 추가했다.
    - Card API는 바꾸지 않았다. 높이는 테두리 때문에 Figma보다 2px 크다.
  - [x] `de1bd00` 인수인계 문서에서 없는 "status bar" 후보를 지웠다. 이전 문서부터 확인 없이 남아 있던 항목이다.
  - [x] PR #33 Select 드롭다운 스크롤(`select-popup.tsx`의 `useTopLayerList`)
    - 바깥 스크롤이나 창 크기 변경이 생겨도 닫지 않고 트리거를 따라간다.
    - 목록을 붙이는 방식
      - 기본: 문서 좌표(absolute). 페이지 스크롤은 브라우저가 함께 옮긴다.
      - 스크롤 상자 안: CSS anchor positioning을 지원하는 브라우저(Chrome·Edge 125+, Safari 26+)에서는 트리거에 `anchor-name`(useId 기반)을 달아 브라우저가 붙인다. 지원하지 않는 브라우저에서는 JS로 따라간다.
      - fixed·top layer 조상(Modal, BottomSheet, 화면 하단 고정) 안: 목록도 fixed로 둔다.
    - 위·아래 방향은 연 순간 정하고 그대로 유지한다.
    - 닫히는 경우: 트리거의 목록 쪽 끝이 화면이나 스크롤 상자 안쪽 밖으로 나갈 때. 처음 열 때는 이 검사를 하지 않는다.
    - 같은 훅을 쓰는 TextFieldSelect와 Calendar 년·월 목록도 같은 동작이 된다.
  - [x] PR #34 Tabs·TagList sticky(별도 세션 작업)
    - TabList, TabNav, TagList에 `sticky`, `stickyTop`(px, 기본 0) prop을 추가했다.
    - 고정되면 배경 `surface-elevated-01`만 깐다. 그림자와 구분선은 없다.
    - 부모가 보이는 동안만 고정된다.
    - 펼친 TagList는 고정된 채로 세로 스크롤하면 닫히고, 닫힌 뒤에도 상단에 남는다. 닫히는 동안에는 scroll anchoring을 끈다.
    - 공용 값은 내부 조각 `sticky.ts`에 둔다(exports에 넣지 않음).
    - 스토리: Samples/Sticky(TabsSticky, TagListSticky, UnderTopAppBar), Navigation/Tabs의 Sticky
    - 탭과 태그 목록, 본문 사이 여백은 16이다(사용자 지적 후 `className` pb-4, py-4로 넣음).
- 진행 중인 것: 없음

## 3. 다음에 할 일 (우선순위 순)
1. 다음 컴포넌트나 개선 요청을 받는다(Figma 링크).
2. Tooltip·Popover(`floating.ts`)도 Select처럼 스크롤할 때 흔들리는지 확인한다. 같은 구조라서(fixed 좌표를 JS로 다시 계산) 흔들릴 수 있다. 흔들리면 PR #33과 같은 방식(문서 좌표, anchor positioning)으로 바꾼다. 이번 범위에는 넣지 않았다.
3. 디자이너에게 전달할 것을 모아 전한다(각 PR 본문에 있음).
   - 컴포넌트별 항목
     - Alert: 가이드와 디자인이 맞지 않는다(banner 닫기, contents 타입). `infromation` 오타가 있다.
     - Spinner: 모션 정의가 없다.
     - Progress: 선형 영역 이름이 "Spinner"로 잘못 붙어 있다.
     - Indicator: 숫자형 위치와 여백, 화살표 disabled, swiper_atomic의 용도
     - StepIndicator: simple 형의 선 색과 정렬, "현재 단계는 굵게, 예정 단계는 연하게"가 디자인에 반영되지 않음, 링크 단계의 피드백
     - Sticky: 고정될 때의 배경·그림자·구분선, 탭과 태그 목록을 함께 쓸 때의 간격
   - 토큰: heading 토큰 이름이 Figma와 한 단계 어긋난다.
4. 이전 문서에 남은 것(`archive/2026-11-19-02.md`의 3번)
   - Figma dark 값 문제 전달
   - 보류한 리뷰 항목(PR #19)
   - 다크모드 Toggle 후속
   - 두 색 아이콘
5. swiper peer를 선택 의존성(`peerDependenciesMeta` optional)으로 바꿀지 검토한다.
6. 전체 로드맵: React 컴포넌트·Storybook → Vue 컴포넌트와 Storybook(Nuxt) → Next·Nuxt 샘플 페이지

## 4. 결정 사항과 이유
| 결정 | 이유 | 버린 대안 |
|---|---|---|
| Select 목록은 스크롤해도 닫지 않고 따라간다. 트리거가 가려지면 닫는다 | 사용자 요청. top layer라 그대로 두면 목록만 헤더나 Modal 위에 남는다 | 기존: 스크롤하면 바로 닫기 |
| 따라가기는 브라우저가 맡는다: 문서 좌표(absolute) + CSS anchor positioning, 미지원 브라우저는 JS로 보정 | JS로 fixed 좌표를 고치면 한 프레임 늦어 흔들렸다(사용자 확인) | 스크롤 이벤트에서 fixed 좌표를 계속 고치기 |
| anchor-name은 useId 기반(`--pds-select-…`)으로 짓는다. 닫을 때는 자기가 단 이름만 지운다 | tsup CJS 번들은 모듈마다 전역 카운터가 따로 생긴다. Calendar 년·월은 트리거를 같이 쓴다 | 전역 번호 |
| 가려짐을 판단할 스크롤 상자는 열 때 한 번만 모은다. fixed 조상이나 top layer 조상에서 멈춘다 | 효율. 그 위의 조상은 트리거를 자르지 않는다 | 스크롤할 때마다 다시 모으기 |
| sticky는 prop(`sticky`, `stickyTop`)으로 넣고, 고정되면 배경만 깐다 | Figma에 정의가 없어 최소로 했다(별도 세션, 사용자 확인) | 쓰는 쪽이 className으로 처리 |
| 이전 결정(floating.ts, Carousel·swiper, StepIndicator 등) | 유지 | `archive/2026-11-20-01.md` 4번 |

## 5. 막힌 점 / 미해결 이슈
- 문제: ego-browser는 백그라운드 탭에서 프레임이 돌지 않아 scroll 이벤트도 발생하지 않는다. 스크롤 동작을 잴 때는 `page.mouse.wheel`을 쓰거나, 스크롤 뒤 스크린샷을 찍어 프레임을 진행시켜야 한다.
- 문제: 화면이 흔들리는지는 DOM 측정으로 확인할 수 없다. 스크롤 직후 같은 동기 구간에서 목록과 트리거의 차이를 재면 문서 좌표 방식은 확인된다. 그러나 스크롤 상자 안의 anchor 방식은 DOM 값이 다음 프레임에야 맞춰진다. 그래서 흔들리지 않는다는 것은 사용자가 Chrome 계열에서 눈으로 확인했다.
- 문제: 스크립트로 `element.click()`을 하면 pointerdown이 생기지 않는다. 그래서 바깥을 누르면 닫히는 동작을 시험할 수 없다. 이런 시험은 `page.mouse.click`으로 한다.
- 미확인
  - Safari·Firefox 실기기에서의 Select 따라가기
  - 실제 터치 기기
  - sticky의 다크 모드와 안쪽 스크롤 영역 안 TagList 닫힘
  - Modal 본문을 실제로 스크롤했을 때 Select 동작(스토리에서 본문이 넘치지 않음)

## 6. 주의사항
- 건드리면 안 되는 파일·설정
  - 새 공개 컴포넌트는 `packages/ui/package.json`의 `exports`와 `tsup.config.ts` entry 둘 다에 넣는다. 내부 조각(`floating.ts`, `sticky.ts`, `select-popup.tsx`)은 넣지 않는다.
  - `packages/tokens/theme.css` 끝의 다크 블록 2개는 항상 같은 값이어야 한다.
  - `packages/ui/tsconfig.json`의 `paths`(react 타입 고정)를 지우면 swiper 타입 오류가 다시 난다.
  - `select-popup.tsx`의 `useTopLayerList`를 바꾸면 아래 컴포넌트를 모두 확인한다.
    - Select, TextFieldSelect, Calendar 년·월, DatePicker
    - 재현 스토리 `Samples/SelectOverflow`(overflow, Modal, BottomSheet, 화면 아래, StrictMode)
- 알려진 함정
  - 훅을 쓰는 공개 컴포넌트는 맨 위에 `"use client";`를 둔다.
  - `includes`, TSDoc 안의 꺾쇠 괄호, 중첩 삼항은 쓰지 않는다(lint).
  - 이 PC에는 `python`이 없다. 셸에서 파일을 고칠 때는 CRLF를 맞춰 주는 node 스크립트를 쓴다.
  - 새 스토리 파일을 추가하면 Storybook을 다시 띄워야 반영된다. 사용자 터미널의 Storybook(6007)도 마찬가지다.
  - 별도 세션이 같은 작업 폴더에서 브랜치를 바꾸거나 커밋할 수 있다. 커밋하기 전에 `git branch --show-current`로 확인한다.
- 작업 규칙(세션 합의, 새 세션에서 다시 확인)
  - 커밋·push·PR·merge·브랜치 삭제·Vercel·설정 변경은 매번 따로 승인받는다. 원격 main 보호 규칙은 바꾸지 않는다.
  - 브랜치는 merge된 것만, 5가지 조건을 확인하고 보고한 뒤 승인을 받아 지운다.
  - 다운로드(Figma 에셋, 패키지 설치)는 채팅에서 명시적으로 승인받는다.
  - 코드를 커밋하기 전에 `pre-commit-simplify`(Opus 1개)로 검토한다. Figma 확인은 figma-inspector(Sonnet)에 맡긴다. 브라우저 확인은 ego-browser로 한다.
  - 판단이 갈리는 동작이나 API는 구현하기 전에 묻는다. 확인하지 못한 항목은 통과로 쓰지 않는다. CI는 폴링하지 않는다.
  - 새로 맡는 독립 작업은 별도 세션으로 열 수 있다(사용자가 고름).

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
- `packages/ui/src/select-popup.tsx`: `useTopLayerList`. Select 계열 드롭다운의 top layer 배치, 따라가기, 가려지면 닫기
- `packages/ui/src/select-overflow.stories.tsx`: 드롭다운 재현 스토리(Samples/SelectOverflow)
- `packages/ui/src/sticky.ts`, `tabs.tsx`, `tag-list.tsx`, `sticky-samples.stories.tsx`: sticky
- `packages/ui/src/card-samples.stories.tsx`: Card Figma 샘플
- `packages/ui/src/floating.ts`: Tooltip·Popover 위치 계산. 다음에 할 일 2번의 대상
- `docs/handoff/archive/2026-11-20-01.md`: 직전 인수인계
- 관련 링크
  - Figma `PDS_v2_leejw`(fileKey `jaF0jPAMqPXRfNNIAOSwgb`, 주소는 별도 관리)
  - 노드: Card `11431:48821`. 이전 노드는 직전 인수인계 8번에 있다.
  - GitHub `origin`(Private): PR #33, #34

## 9. 새 세션 시작 지시문
> `D:/workspace/playground/PDS`에서 docs/handoff/CURRENT.md를 읽고 현재 상태를 짧게 요약해 확인받아. 현재 브랜치와 미커밋 변경, `main`이 `origin/main`과 같은지 확인해. "3. 다음에 할 일"은 사용자가 고른 것부터 진행하고, 커밋·push·PR·merge·브랜치 삭제·Vercel 작업은 승인 없이 하지 마.
