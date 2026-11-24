# 인수인계 — 2026-11-24-01

> 새 세션은 이 문서만 읽고 바로 이어서 작업할 수 있어야 합니다.
> 접속 정보·토큰·고객사 내부 정보는 적지 않습니다. (위치만 표기: "별도 관리")

## 1. 한 줄 요약
React Storybook을 10으로 올리고(PR #42), 같은 디자인 시스템의 Vue 버전을 시작했다. 뼈대(PR #43), 1단계 16개 컴포넌트(PR #44~#46), 2단계 입력 6개(PR #47, #48)를 main에 merge했다. 다음은 2단계 PR C(SearchBar, SegmentedControl, Chip)다.

## 2. 현재 상태
- 작업 폴더: `D:/workspace/playground/PDS`. Claude 앱 메인 세션에서 작업한다.
- 브랜치: `main`. 원격과 로컬이 같다. merge된 작업 브랜치 7개가 로컬과 원격에 남아 있다(아래 3번 6).
- 마지막 커밋: `411bcea` (Merge PR #48 feat/vue-text-input). 이 문서 갱신은 아직 커밋하지 않았다.
- 빌드/테스트
  - PR #42~#48 CI 모두 성공(lint, build, Vercel)
  - 로컬: `pnpm lint`, `pnpm build`(각 6개 작업), ui·ui-vue(vue-tsc)·docs-vue 타입체크 통과
- 완료한 것(2026-11-23-03 이후)
  - [x] React Storybook 8 → 10.6.8 (PR #42)
    - addon-essentials·actions·links 제거, addon-docs 추가. `main.js`는 `import.meta.resolve`, autodocs는 preview의 `tags`
    - Carousel 스토리만 "Rendered more hooks" 오류(원인 미확인) → 데코레이터를 `<Story />` 대신 `{Story()}`로 호출
    - 처음 PR에서 lockfile 범위 불일치로 Vercel 설치 실패 → 고친 커밋 포함
  - [x] Vue 0단계 뼈대 (PR #43)
    - `packages/ui-vue`(`@acme/ui-vue`, Vite 라이브러리 모드), `apps/docs-vue`(Storybook 10 vue3-vite, 6007), `apps/nuxt`(`web-nuxt`, Nuxt 4, 3001)
    - `@repo/eslint-config/vue.js`(eslint-plugin-vue 9), turbo `.output/**`, CI에 ui-vue 타입체크, CLAUDE.md 갱신
  - [x] Vue 1단계 (PR #44, #45, #46)
    - Icon, ButtonText, ButtonIcon, ButtonFloating, ButtonLink, ButtonGroup
    - Badge, Tag(TagSorting, TagButton), ChipAction, Avatar, Thumbnail
    - Spinner, ProgressBar(+ProgressCircle), Indicator(Dot, Number)
  - [x] Vue 2단계 PR A, B (PR #47, #48)
    - Checkbox, Radio, Toggle
    - TextField(이메일 자동완성 포함), Textarea, TextFieldMulti
    - 입력 컴포넌트 포커스 규칙(`focus()`만 노출) 정함
    - 미뤘던 스토리 추가: ButtonGroup Dismiss, Spinner InComponent
  - 검증 방식: React(6006)와 Vue Storybook을 같은 story id로 열어 자동 비교한다(DOM 속성, computed style, 라이트·다크·hover·active, id 정규화). 지금까지 옮긴 스토리는 모두 차이 없음. 입력 동작(클릭, 키보드, 한글 조합, 붙여넣기)도 양쪽에서 같은 결과를 확인했다.
- 진행 중인 것: 없음

## 3. 다음에 할 일 (우선순위 순)
1. **Vue 2단계 PR C**: SearchBar(제안 목록), SegmentedControl, Chip(ChipGroup, Chip, ChipCard)
   - SearchBar는 `select-list.ts`, `highlight-match.vue`, `field.ts`, `clear-button.vue`를 재사용한다.
   - ChipGroup은 `v-model`과 provide/inject로 Chip에 상태를 나누는 패턴을 처음 정한다. 판단이 갈리면 구현 전에 묻는다.
2. **Vue 3단계 계획**: List, DataCell, Card, Table, Tabs, Accordion, Breadcrumb, TopAppBar, BottomTabBar, Pagination(Select 필요), StepIndicator, TagList
3. **Vue 4단계(오버레이)**: Modal, BottomSheet, Select, TextFieldSelect, Tooltip, Popover, Toast, Snackbar, Calendar, DatePicker, Carousel
   - `select-popup.tsx`의 팝업 본체(top layer, BottomSheet)를 옮긴다.
   - 미뤄 둔 스토리: TextField `WithSelect*` 4개, `Samples/TextField`(text-field-samples) 전체
4. **Vercel 프로젝트(Vue Storybook, Nuxt)**: 아직 없다. 새로 만드는 일이라 승인 필요
5. **React·Vue Storybook composition + 소개 페이지**: 1단계 이후에 붙이기로 했다. React Storybook을 시작점으로 `refs`와 Introduction(MDX)
6. **merge된 브랜치 정리**: `chore/storybook-10`, `feat/vue-setup`, `feat/vue-icon-buttons`, `feat/vue-display`, `feat/vue-feedback`, `feat/vue-choice`, `feat/vue-text-input`. 5가지 조건 확인·보고 후 승인을 받아 지운다.
7. **ProgressBar TopOfScreen 스토리**(React·Vue 공통): 스토리 decorator를 다시 지정해도 meta의 `w-87.5` 감싸개가 빠지지 않는다(Storybook은 decorator를 더하기만 함). React와 함께 고친다.
8. 이전 문서에서 이어지는 것(`archive/2026-11-23-03.md` 3번)
   - PR #39에서 확인하지 못한 것(Modal·BottomSheet 안 Tooltip·Popover, 가장자리 뒤집기, 스크롤 상자 안 흔들림)
   - CI에 docs 타입체크 추가 검토
   - 디자이너에게 전달할 것(Thumbnail, DatePicker 문구, Snackbar, 토큰 대비 등)
   - 그 이전 문서에 남은 것(Figma dark 값, PR #19 보류 항목, 다크모드 Toggle, 두 색 아이콘)
9. Vercel Storybook 프로젝트 이름 확인: PR 체크에는 `pds-docs`가 나오는데 CLAUDE.md에는 `pds-docs-beta`라고 적혀 있다. 둘이 따로 있는지 확인한다.

## 4. 결정 사항과 이유
| 결정 | 이유 | 버린 대안 |
|---|---|---|
| React Storybook을 먼저 10으로 올리고 Vue도 10 | 공유 eslint-config와 설정 방식을 하나로, 최신 버전 | Vue만 10(버전 혼재), 둘 다 8 |
| Vue는 같은 모노레포에 `packages/ui-vue`, `apps/docs-vue`, `apps/nuxt`(`web-nuxt`) | 토큰·아이콘 `workspace:*` 공유, CI 공유. 패키지명 `nuxt`는 의존성과 충돌 | 별도 저장소 |
| 컴포넌트마다 `<name>.vue` + `<name>.ts`(타입, 이름 있는 export) | ESLint 타입 검사가 `.vue` 안 타입을 읽지 못함 | 타입을 SFC 안에 |
| `exports.types`는 `src/*.ts` | React와 같은 방식, 빌드 없이 lint·타입 검사 | vue-tsc로 d.ts 생성 |
| `vite.config.ts`는 tsconfig·lint에서 제외 | `@vitejs/plugin-vue` 6 타입이 TS 5.5에서 문법 오류 | TypeScript 올리기 |
| eslint-plugin-vue 9 | 저장소는 `@typescript-eslint` 6(`@vercel/style-guide`) | 10 |
| 값은 `v-model`만(`defineModel`) | Vue 관례. 초기값은 `ref`로 | `defaultValue`/`defaultChecked` props |
| 입력 컴포넌트: `inheritAttrs: false`, class·style은 바깥, 나머지는 `inputAttrs($attrs)`로 input. 내부 값은 `v-bind` 뒤 | 폼 제출·접근성. 쓰는 쪽이 `type`·`checked` 등을 덮지 못하게 | Vue 기본 상속 |
| 입력 컴포넌트는 `defineExpose({ focus })`만 | 접근성·안정성 우선(사용자 결정). DOM을 직접 바꾸면 v-model과 어긋나고, 묶음 컴포넌트는 포커스 자리를 스스로 정해야 함 | input 요소 노출, 노출 안 함 |
| 버튼 계열은 노출 없음 | 바깥 요소가 곧 포커스 대상(`$el.focus()`) | 버튼에도 `focus()` |
| Radio는 기본 radio v-model을 쓰지 않고 `value ?? "on"`과 직접 비교(숫자·문자열 같게) | 기본 방식은 value·v-model이 둘 다 없으면 선택돼 버림 | Vue 기본 v-model |
| TextField·Textarea는 `:value` + `@input`, 입력 뒤 `syncValue` | Vue 텍스트 v-model은 한글 조합 중 갱신 안 함(React는 갱신). 부모 가공 값이 이전과 같으면 다시 칠하지 않음 | v-model |
| 렌더를 바꾸는 콜백은 함수 props로(`onClick`, `onDelete`, `onSelect`) | 리스너가 있는지 알아야 함(React와 같은 동작). 수식어 없이 `@click` 등으로 준다 | emit + 별도 boolean prop |
| TagSorting 글자는 `text` prop | 삭제 버튼 이름("… 삭제")에도 써서 slot으로 못 받음(사용자 결정) | slot + delete-label |
| `aria-expanded`/`aria-selected`는 `"false"` 글자로 | Vue는 boolean false면 속성을 지움 | 그대로 |
| Chip은 2단계로, TextFieldSelect는 4단계로 | v-model·provide/inject 패턴은 입력과 함께. TextFieldSelect는 팝업 본체 필요 | 원래 단계 |
| Vue 스토리는 React와 title·export 이름을 똑같이 | story id로 자동 비교 | 자유롭게 |
| 이전 결정 | 유지 | `archive/2026-11-23-03.md` 4번 |

## 5. 막힌 점 / 미해결 이슈
- 문제: React Storybook 10에서 Carousel 스토리만 "Rendered more hooks" 오류
  - 시도한 것: 데코레이터 제거·`Story()` 호출 비교 → `<Story />`(컴포넌트)로 그릴 때만 남
  - 추측되는 원인: 소스 데코레이터(`jsxDecorator`)와 Swiper 조합. 확인 못 함
  - 지금은 `{Story()}`로 우회(주석 있음)
- 문제: Vue Docs의 Show code에 slot 내용(아이콘, 글자)이 보이지 않는다. 스토리마다 코드를 직접 적어야 해서 두었다.
- 문제: Storybook 10 vue3-vite가 기본 docgen(`vue-docgen-api`)에 deprecation 경고를 낸다. 빌드는 통과. 나중에 `vue-component-meta` 검토
- 미확인
  - Vue `focus()` 호출 자체(타입체크로 노출만 확인)
  - `syncValue`(부모가 값을 가공하는 경우). 예시가 4단계 samples에 있음
  - 실제 `<form>` 제출 때 값 전송(`name`·`value`가 input에 붙는 것까지만 확인)
  - Nuxt SSR에서 하이드레이션 전 이미지 로드 실패(React도 같은 조건)
  - Radio에서 부모가 갱신을 거부할 때 DOM 선택과 상태가 어긋날 수 있음(드묾, 기록만)
  - 이전 문서의 미확인(Safari·Firefox 실기기, 터치 기기, 스크린리더 실청취 등)은 그대로

## 6. 주의사항
- 건드리면 안 되는 파일·설정
  - 새 Vue 공개 컴포넌트는 `packages/ui-vue/package.json`의 `exports`와 `vite.config.ts`의 `build.lib.entry` 둘 다에 넣는다. 내부 조각(`field.ts`, `input-attrs.ts`, `select-list.ts`, `email-autocomplete.ts`, `progress.ts`, `indicator-text.ts`, `field-message.vue`, `status-icon.vue`, `clear-button.vue`, `highlight-match.vue`)은 넣지 않는다.
  - React 쪽 주의사항(exports+tsup entry, 다크 블록 2개, `paths`, `useTopLayerList`, `useFloating`, DatePicker `commit`)은 `archive/2026-11-23-03.md` 6번 그대로
- 알려진 함정
  - Vue: `useAttrs()`와 `useSlots()`는 반응형이 아니다. `computed`로 감싸지 말고 템플릿이나 렌더 때 부르는 함수로 읽는다.
  - Vue: `v-if`/`v-else` 사이에 HTML 주석을 두지 않는다(주석은 script로). `<component :is="Fragment">`는 자식을 그리지 않는다(TextField는 함수형 컴포넌트 `MaybeStack` 사용).
  - Vue: 쓰는 쪽은 `readonly`(소문자), Textarea 카운터는 `maxLength`로 준다. React식 `readOnly`, HTML식 `maxlength`는 prop에 걸리지 않는다.
  - 작업 폴더 파일이 CRLF로 바뀌어 있다(git autocrlf). `node -e`나 `sed`로 여러 줄을 `\n` 기준으로 바꾸면 적용되지 않는다. 편집 도구를 쓴다.
  - 6006/6007 포트는 다른 세션이 쓰고 있을 수 있다. 그 서버는 새 파일 생성 전에 떴으면 Tailwind 클래스가 빠져 있다. 비교할 때는 제 서버를 6008 등에 따로 띄우고, 다른 세션 서버는 끄지 않는다.
  - React Storybook 10의 데코레이터에서 Swiper를 쓰는 스토리는 `{Story()}`로 호출한다.
  - lockfile: package.json 버전 범위를 손으로 바꾸면 `pnpm install`이 그냥 지나칠 수 있다. `pnpm install --frozen-lockfile`로 CI와 같은 조건을 확인한다.
  - 이전 문서의 함정(`"use client"`, React 18/19 타입, lint 규칙, `*.tsbuildinfo`, python 없음, Storybook 재시작)은 그대로
- 작업 규칙(세션 합의, 새 세션에서 다시 확인)
  - 커밋·push·PR·merge·브랜치 삭제·Vercel·설정 변경은 매번 따로 승인받는다. 원격 main 보호 규칙은 바꾸지 않는다.
  - 다운로드(패키지 설치, Figma 에셋)는 채팅에서 명시적으로 승인받는다.
  - 코드 커밋 전 `pre-commit-simplify`(Opus 1개). Figma 확인은 figma-inspector(Sonnet), 브라우저 확인은 ego-browser
  - 판단이 갈리는 동작이나 API는 구현 전에 묻는다. 확인하지 못한 항목은 통과로 쓰지 않는다. CI는 폴링하지 않는다.
  - 새 컴포넌트와 동작 변경은 브랜치(`feat/<name>`, `fix/<name>`, `chore/<name>`)에서 PR로. merge는 merge commit(`--delete-branch` 쓰지 않음)
  - Vue 작업은 Figma를 다시 보지 않고 이미 Figma와 맞춘 React를 기준으로 비교한다.

## 7. 실행 방법
```bash
# 작업 폴더: D:/workspace/playground/PDS (.nvmrc = 26)
pnpm install
pnpm --filter docs dev        # React Storybook 10 (6006)
pnpm --filter docs-vue dev    # Vue Storybook (6007)
pnpm --filter web-nuxt dev    # Nuxt 앱 (3001)
# 검증 (자동 테스트 없음)
pnpm lint
pnpm build
cd packages/ui-vue && npx vue-tsc --noEmit   # React 쪽은 npx tsc --noEmit
pnpm install --frozen-lockfile                # CI와 같은 설치 조건
```
- React·Vue 자동 비교 스크립트: `C:/Users/PC-2282/ego/vue-phase1-compare/compare.mjs`(저장소 밖, ego-browser로 실행). 예:
  `ego-browser nodejs -e "globalThis.COMPARE = { vuePort: 6008, prefixes: ['inputs-textfield--'], skip: [], spaceName: 'compare' }; await import('file:///C:/Users/PC-2282/ego/vue-phase1-compare/compare.mjs')"`

## 8. 관련 파일
- `packages/ui-vue/src/`: Vue 컴포넌트(`<name>.vue` + `<name>.ts` + `<name>.stories.ts`)
- `packages/ui-vue/src/input-attrs.ts`: 입력 컴포넌트 속성 나누기 규칙
- `packages/ui-vue/src/field.ts`: 입력 박스 클래스, 메시지, 크기, `syncValue`
- `packages/ui-vue/src/select-list.ts`, `highlight-match.vue`, `email-autocomplete.ts`: 목록 조각(SearchBar에서 재사용)
- `packages/ui-vue/vite.config.ts`, `package.json`: 진입점 등록
- `apps/docs-vue/.storybook/`: Vue Storybook 설정(React와 같은 테마 툴바·메뉴 순서)
- `apps/nuxt/`: Nuxt 샘플(`app/app.vue`, `nuxt.config.ts`, `.eslintrc.cjs`)
- `packages/eslint-config/vue.js`: Vue ESLint 설정
- `apps/docs/.storybook/main.js`, `preview.ts`: React Storybook 10 설정
- `docs/handoff/archive/2026-11-23-03.md`: 직전 인수인계
- 관련 링크
  - Figma `PDS_v2_leejw`(fileKey `jaF0jPAMqPXRfNNIAOSwgb`, 주소는 별도 관리)
  - GitHub `origin`(Private): PR #42~#48

## 9. 새 세션 시작 지시문
> `D:/workspace/playground/PDS`에서 docs/handoff/CURRENT.md를 읽고 현재 상태를 짧게 요약해 확인받아. 먼저 현재 브랜치, 미커밋 변경, `main`과 `origin/main`이 같은지 확인해. "3. 다음에 할 일"은 사용자가 고른 것부터 진행하고, 커밋·push·PR·merge·브랜치 삭제·Vercel 작업은 승인 없이 하지 마.
