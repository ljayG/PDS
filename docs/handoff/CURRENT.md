# 인수인계 — 2026-11-19-02

> 새 세션은 이 문서만 읽고 바로 이어서 작업할 수 있어야 합니다.
> 접속 정보·토큰·고객사 내부 정보는 적지 않습니다. (위치만 표기: "별도 관리")

## 1. 한 줄 요약
2026-11-19-01 이후 Tabs 밑줄 모션, ButtonGroup dismiss, BottomTabBar(하단 고정), 다크모드(Figma dark 값, OS 설정 + data-theme), Top app bar 검색창(SearchBar fill)을 main에 merge했다(PR #20~#24). 지금 브랜치는 `main` 하나뿐이고 main CI 성공 상태다.

## 2. 현재 상태
- 작업 폴더: `D:/workspace/playground/PDS` (Claude 앱 단독 작업)
- 브랜치: `main` 하나(원격·로컬 같음). 작업 브랜치는 모두 merge 후 삭제(5개 조건 보고·승인).
- 마지막 커밋: `0cca3f7` (Merge PR #24 fix/top-app-bar-search). 이 문서 갱신은 아직 커밋 전.
- 빌드/테스트: main CI 성공(`0cca3f7`, lint + `@acme/ui` typecheck + build, 경고 없음). 로컬 전체 lint, `@acme/ui` typecheck, `turbo run build --filter=web` 통과.
- 완료한 것(2026-11-19-01 이후)
  - [x] PR #20: Tabs primary 선택 선이 선택한 탭으로 200ms 미끄러짐(선 하나를 `offsetLeft`/`offsetWidth`로 이동, 재기 전엔 탭 border, 줄·탭 전체 ResizeObserver, `LineContext`)
  - [x] PR #21: ButtonGroup `type="dismiss"`(가로: 체크박스 왼쪽 + 버튼 오른쪽 auto 마진, 세로: 첫 버튼 전체 폭 + 텍스트 버튼 가운데). with icon은 split + ButtonIcon + medium 버튼(스토리만). Figma 파일 `PDS_v2_이종원작업`(=leejw)
  - [x] PR #22: BottomTabBar(`nav > ul`)·BottomTabLink(`li > a`, href·icon·current·onClick). 기본 하단 고정(`fixed` prop, `z-10`), safe area 여백(`env(safe-area-inset-bottom)`), 고정일 때 바 위 휠·터치 스크롤 막음(`"use client"`). `@acme/icons`에 homeFill·heartFill·documentFill·inquiryFill(PDS_asset 원본)
  - [x] PR #23: 다크모드. `theme.css` `@theme`는 light 값, dark 값 98개는 파일 끝 두 블록(`@media (prefers-color-scheme: dark)` + `:root[data-theme="dark"]`, 같은 내용). `data-theme`가 OS보다 우선, `color-scheme`과 Tailwind `dark:` 변형도 같은 규칙. body 배경·글자색(`@layer base`), Storybook 툴바 색 모드(Light/Dark/System), Docs 미리보기 배경. 컴포넌트: Badge warning 글자 `text-static`, Tabs·TagList 그라디언트 끝색 `surface-elevated-01`, Checkbox·Chip 연한 회색을 시맨틱 토큰으로
  - [x] PR #24: SearchBar `appearance: "line" | "fill"`(TextField와 같은 이름·모양, 공용 `fieldBoxWithin`), TopAppBar search 예시를 medium + fill로, big-title 윗줄 gap 4
- 진행 중인 것: 없음

## 3. 다음에 할 일 (우선순위 순)
1. 디자이너에게 Figma dark 값 문제 전달(PR #23 본문 목록): 배경과 거의 같은 값(연한 배지 `element-*-lighter`, `action-primary-selected/on`, secondary 버튼 면·테두리, 테이블 헤더 `surface-secondary-subtler`, hover `action-neutral-hover`=배경, 구분선 `divider-neutral-light`), Modal 딤 흰색 50%, 글자 대비 4.5 미만(Avatar 이니셜, 텍스트 버튼, 링크), `element-neutral-light`(코드는 gray-70으로 임시), `yellow/95` 값, 변수 이름 오타(`terairy`, `teel`). Figma가 고쳐지면 값을 다시 받아 반영.
2. 다음 컴포넌트를 받는다(Figma 링크). 남은 후보: tooltip, popover, alert(Overlay), breadcrumb, status bar.
3. 보류한 리뷰 항목(PR #19 본문): ButtonIcon·ButtonFloating disabled 모양, Select 목록 오른쪽 클램핑과 열린 상태 locked 전환, Avatar `src=""`, TopAppBar search 뒤로가기 없을 때 왼쪽 여백·빈 `h1`, Overlay `motion-reduce`, Storybook `viteFinal` resolve 병합, `react-library.json` lib(ES2015) 상향 검토.
4. 다크모드 후속: 비활성 Toggle 손잡이(dark에서 어두운 원), 체크 Toggle 켜짐의 체크 색(`element-white`가 dark에서 어두움)은 사용자 확인 전이라 그대로. Toggle icon 타입 꺼짐 모양 차이는 Figma 디자인(light도 같음)이라 손대지 않기로 함. Figma에만 있는 시맨틱 76개와 high-contrast 모드는 범위 밖.
5. 아이콘 남은 것: FieldMessage 상태 아이콘(두 색), FieldInput 지우기, Select 체크. 두 색 아이콘 처리 방식 결정 후.
6. 후속 후보: List 화살표를 `arrowRight`로, 스토리 `w-87.5` 정리(전역 decorator), TextFieldSelect '직접입력', Select 다중 선택, PDS_asset 이름 오타 디자이너 전달, 디자인 스타일 페이지와 theme.css 차이 정리.
7. 전체 로드맵: React 컴포넌트·Storybook → 같은 디자인의 Vue 컴포넌트와 Storybook(Nuxt) → Next(`apps/web`)·Nuxt 샘플 페이지. 토큰(`@acme/tokens`)과 아이콘 데이터(`@acme/icons`) 공유.

## 4. 결정 사항과 이유
| 결정 | 이유 | 버린 대안 |
|---|---|---|
| Figma 기준 파일은 이제 `PDS_v2_leejw`(fileKey `jaF0jPAMqPXRfNNIAOSwgb`). 원본 PDS_v2를 복제한 것으로 노드 ID가 같다(Top app bar 비교로 확인) | 사용자가 이 파일 링크로 작업 | |
| 다크모드: `@theme`에 light, dark는 `@media` + `data-theme` 두 블록에 같은 값으로 재정의. 두 블록은 스크립트로 만들어 값이 같아야 한다 | 사용자: 구형 브라우저도 지원. `light-dark()`는 Chrome 123/Safari 17.5/Firefox 120 미만에서 light까지 색이 빠짐 | `light-dark()` 한 곳 정의 |
| 다크 전환: OS 설정 기본 + html `data-theme="light"|"dark"` 우선. Storybook 툴바 Light/Dark/System(기본 Light) | 사용자 선택 | 수동만, OS만 |
| 다크 범위: theme.css에 있는 시맨틱만(116개 중 값이 다른 98개). Figma dark 값 자체의 대비 문제는 코드에서 고치지 않음. 예외: `element-neutral-light` dark gray-70(Toggle이 안 보여 사용자 승인), `element-neutral-border`(Figma 없음)는 border-neutral-dark를 따름 | 사용자 선택("코드 4건만") | 여기서 dark 값 조정 |
| 다크에서 바뀌면 안 되는 글자는 `text-static`(예: 노란 warning 배지) | 배경이 고정색이면 글자도 고정색이어야 대비 유지 | text-basic |
| BottomTabBar: 링크식, 기본 하단 고정(`fixed={false}`로 끔), 홈 인디케이터는 그리지 않고 safe area, z-10(Select 드롭다운 z-20보다 아래, 오버레이는 top layer), 고정일 때 바 위 휠·터치 스크롤 막음 | 사용자 선택·요청 | 버튼+value, 21px 고정, 위치를 쓰는 쪽에 맡김 |
| ButtonGroup은 레이아웃만. dismiss 가로는 첫 요소 mr-2 + gap 8 = 16, 버튼은 `ml-auto`(체크박스 라벨을 늘리면 빈 곳 클릭이 토글됨). 하단 고정 여백은 className 예시만 | 사용자 선택, 검토 반영 | 조합 prop, 라벨 flex-1 |
| Tabs 밑줄: secondary는 그대로, 모션 200ms(motion-reduce면 즉시) | 사용자 선택 | |
| SearchBar fill: TextField와 같은 `appearance` 이름, 박스 상태 규칙은 `fieldBoxWithin` 하나 | 사용자 선택, 중복 방지 | TopAppBar가 검색창 모양 강제 |
| 이전 결정(브랜치 규칙, 아이콘 원본, Pagination, SegmentedControl 등) | 유지 | `archive/2026-11-19-01.md` 4번 |

## 5. 막힌 점 / 미해결 이슈
- 문제: 세션 중 작업 폴더가 외부에서 `main`으로 전환되는 일이 두 번 있었다(2026-11-19 16:34 등, 내 명령 아님). 한 번은 BottomTabBar 커밋이 로컬 main에 들어가 커밋을 브랜치로 옮겼다.
  - 대응: 커밋 명령에 `test "$(git branch --show-current)" = <브랜치>`를 붙여 확인 후 커밋한다.
  - 필요한 것: 원인(다른 도구, orca worktree 등) 확인은 사용자에게.
- 문제: Figma MCP `get_design_context`·`get_variable_defs`가 페이지(canvas) 노드에서 "nothing selected" 오류. `get_metadata` 후 하위 노드로 다시 호출하면 대부분 성공. 변수 모드 값(light/dark)은 `use_figma`(플러그인 API, 읽기 전용)로 읽었다.
- 문제: ego lite가 느릴 때 CSS 전환 중간 값을 잴 수 없다(Tabs 밑줄, SegmentedControl 중간 움직임 미확인). 끝 위치와 `transitionstart/end` 이벤트로 확인했다.
- 미확인: 다크 블록 구조로 바꾼 뒤 스토리 242개 전체 대비 재측정(값은 같은 선언에서 기계적으로 옮김), 다크모드 fill 검색창, BottomTabBar 실기기 safe area·터치 끌기, Calendar SSR 하이드레이션(사용 화면 없음), Safari·Firefox·구형 브라우저 실기기.

## 6. 주의사항
- 건드리면 안 되는 파일·설정:
  - `packages/ui/package.json`의 `exports`와 `tsup.config.ts`의 entry: 새 공개 컴포넌트는 둘 다에 추가. 내부 조각은 등록하지 않는다.
  - `packages/tokens/theme.css` 끝의 다크 블록 2개는 항상 같은 값이어야 한다(한쪽만 고치지 않는다). 새 시맨틱 토큰은 `@theme`에 light 값, 두 블록에 dark 값을 넣는다(Figma `mode` 컬렉션 dark 값).
  - 공용 조각을 고치면 쓰는 컴포넌트의 스토리를 모두 확인: `field-message.tsx`(TextField, Textarea, Select, TextFieldSelect, SearchBar, DatePicker, TextFieldMulti), `select-popup.tsx`, `drag-scroll.ts`, `icon-paths.tsx`, `field-input.tsx`, `overlay.tsx`, `sheet-layout.tsx`, `notice-viewport.tsx`.
- 알려진 함정:
  - 훅을 쓰는 공개 컴포넌트는 맨 위에 `"use client";`(BottomTabBar는 휠 막기 때문에 붙음. Pagination, TopAppBar, Icon, ButtonIcon에는 없음).
  - `tailwind-merge`가 없어 같은 속성 클래스를 겹치지 않는다. 팔레트(`text-gray-20` 등)를 컴포넌트에 직접 쓰지 않는다(다크에서 안 바뀜). 시맨틱 토큰만 쓴다.
  - 컴포넌트에서 `dark:` 변형은 쓰지 않아도 된다(토큰이 바뀜). 쓸 경우 html의 `data-theme`·OS 규칙을 따른다.
  - `@acme/icons`는 빌드 없이 TS 원본. 새 아이콘은 PDS_asset에서 figma-inspector `download_assets`로 SVG를 받아 파일에서 path를 그대로 읽어 넣는다(배경 rect 제외, 에이전트가 옮겨 적은 값은 쓰지 않음).
  - dts 빌드 lib가 낮아 `Array.prototype.includes` 금지. TSDoc 주석에 `<`, `>`를 쓰면 lint 경고. 중첩 삼항 금지(lint).
  - 셸에서 파일을 고치면 줄바꿈이 섞일 수 있다(`core.autocrlf=true`). 이 PC에는 `python`이 없다(node 사용). `sed -i`는 CRLF를 지울 수 있어 node 스크립트가 안전.
  - Storybook은 `preview_start`(`.claude/launch.json`의 `storybook`, 6006)로 띄운다. ego로 `http://localhost:6006/iframe.html?id=<스토리>&viewMode=story&globals=theme:dark`처럼 확인.
  - PR을 연달아 merge하면 앞 main CI는 `cancel-in-progress`로 취소 표시된다(정상).
- 작업 규칙(세션 합의, 새 세션에서 다시 확인):
  - 커밋·push·PR·merge·브랜치 삭제·Vercel·설정 변경은 매번 별도 승인. 원격 main 보호 규칙은 바꾸지 않는다.
  - 코드 커밋 전에는 `pre-commit-simplify`(Opus 1개) 검토. 몇 줄 수정·문서·설정만이면 생략하고 알린다.
  - 판단이 갈리는 동작·API는 구현 전에 묻는다. 사용자 요청이 모호하면(예: "통일") 무엇을 바꿀지 먼저 확인한다. Figma 확인은 figma-inspector(Sonnet) 에이전트로.
  - 미확인 항목은 통과로 쓰지 않는다. CI는 폴링하지 않고 사용자에게 끝났는지 받는다.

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
- `packages/tokens/theme.css` — 토큰. `@theme`(light) + 파일 끝 다크 블록 2개, color-scheme, `@custom-variant dark`
- `apps/docs/.storybook/preview.ts`, `preview.css` — 색 모드 툴바, body·Docs 배경, 소스 보기 아이콘 이름 변환
- `apps/web/app/globals.css` — body 배경·글자색(`@layer base`)
- `packages/ui/src/bottom-tab-bar.tsx` — BottomTabBar, BottomTabLink
- `packages/ui/src/tabs.tsx` — 움직이는 밑줄(`LineContext`, TabRow 측정)
- `packages/ui/src/button-group.tsx` — equal/split/dismiss 레이아웃
- `packages/ui/src/search-bar.tsx`, `field-message.tsx` — SearchBar `appearance`, 공용 `fieldBoxWithin`
- `packages/icons/src/index.ts` — 아이콘 데이터(+ homeFill, heartFill, documentFill, inquiryFill)
- `docs/handoff/archive/2026-11-19-01.md` — 직전 인수인계
- 관련 링크: Figma `PDS_v2_leejw`(fileKey `jaF0jPAMqPXRfNNIAOSwgb`, 주소는 별도 관리), `PDS_asset`(fileKey는 메모리). 노드: Bottom Tab Bar `11359:82829`, Button group `11351:46736`, Top app bar `11346:38074`(컴포넌트셋 `1402:69675`), 변수 컬렉션 `mode`(light/dark/high-contrast). GitHub `origin`(Private), PR #20~#24.

## 9. 새 세션 시작 지시문
> `D:/workspace/playground/PDS`에서 docs/handoff/CURRENT.md를 읽고 현재 상태를 짧게 요약해 확인받아. 현재 브랜치와 미커밋 변경, `main`이 `origin/main`과 같은지 확인해. "3. 다음에 할 일"은 사용자가 고른 것부터 진행하고, 커밋·push·PR·merge·브랜치 삭제·Vercel 작업은 승인 없이 하지 마.
