# 인수인계 — 2026-11-18-02

> 새 세션은 이 문서만 읽고 바로 이어서 작업할 수 있어야 합니다.
> 접속 정보·토큰·고객사 내부 정보는 적지 않습니다. (위치만 표기: "별도 관리")

## 1. 한 줄 요약
2026-11-18-01 이후 Snackbar 모달 규칙, Tabs(+마우스 끌기, 링크식 TabNav·TabLink), Storybook 메뉴 그룹, TopAppBar를 main에 merge했다(PR #6~#11, main `0bc35db`). 브레이크포인트 변경(`chore/breakpoints`)과 아이콘 공통화 1단계(`feat/icons`)는 로컬에 커밋만 하고 push 전이다.

## 2. 현재 상태
- 작업 폴더: `D:/workspace/playground/PDS` (Claude 앱 단독 작업)
- 브랜치
  | 브랜치 | HEAD | 원격 | 내용 |
  |---|---|---|---|
  | `main` | `0bc35db` | `origin/main`과 같음 | Merge PR #11(TopAppBar). 최신 main CI 성공 |
  | `chore/breakpoints` | `04bc240` | 없음(push 전) | 브레이크포인트를 Figma 값으로 정의, `CLAUDE.md` 규칙 문장 수정 |
  | `feat/icons` | `1c54330` | 없음(push 전) | `@acme/icons` 패키지 + 공개 `Icon`, `icon-paths.ts` 대체 |
  | `feat/top-app-bar` | `f42bc28` | 원격·로컬에 남음 | PR #11 merge 완료. 삭제는 5개 조건 보고 후 승인 필요(아직 보고 안 함) |
  | `docs/handoff-2026-11-18-02` | (이 문서) | 없음 | 이 인수인계 문서 작성 브랜치 |
- 두 로컬 브랜치는 모두 `CLAUDE.md`를 고치지만 서로 다른 줄이다(충돌 예상 없음, 미확인).
- 빌드/테스트: main CI 성공. `chore/breakpoints`, `feat/icons`는 로컬에서 `@acme/ui` tsc, `turbo run lint build --filter=web --filter=docs --filter=@acme/ui` 통과. 원격 CI는 push 전이라 미실행.
- 완료한 것(2026-11-18-01 이후)
  - [x] PR #6: 인수인계 2026-11-18-01 정정
  - [x] PR #7: 액션이 있는 Snackbar는 모달을 닫은 뒤 띄우는 규칙(JSDoc), 스토리 `OverModal` → `AfterModal`
  - [x] PR #8: Tabs(`Tabs`, `TabList`, `Tab`, `TabPanel`), 토큰 `--color-text-bolder-inverse`, Tabs 스토리 Navigation 그룹
  - [x] PR #9: Storybook 메뉴를 역할별 그룹으로(`preview.ts` storySort)
  - [x] PR #10: Tabs 마우스 끌기 + 링크식 `TabNav`, `TabLink`(내부 `TabRow`로 공통 부분 정리)
  - [x] PR #11: TopAppBar(type logo·basic·search·big-title·popup), 토큰 `--text-navigation-title-medium`(22px), `arrowLeftPath`
  - [x] 시각 미확인 항목 확인: Toast·Snackbar 화면·0.2초 전환·모달 위 겹침, Accordion 높이 전환, Snackbar 포커스 멈춤(모두 통과). 이 과정에서 "모달 위 Snackbar 액션을 누를 수 없음"을 찾아 PR #7 규칙으로 정리
  - [x] 브랜치 정리: PR #5~#10 브랜치와 `test/orca-pds`, `feat/tabs-drag` 삭제(승인 후)
  - [x] (로컬) 브레이크포인트, 아이콘 공통화 1단계 커밋
- 진행 중인 것
  - [ ] `chore/breakpoints`, `feat/icons` push·PR(승인 대기)
  - [ ] `feat/top-app-bar` 브랜치 삭제 조건 보고
  - [ ] 아이콘 공통화 2단계 이후(3번)

## 3. 다음에 할 일 (우선순위 순)
1. `chore/breakpoints`, `feat/icons`를 push하고 PR을 각각 만든다(승인 후). CI 결과를 보고 merge(승인 후). `feat/top-app-bar`는 5개 조건을 보고하고 승인 후 삭제한다.
2. 아이콘 공통화 2단계: 파일 안에만 있는 아이콘을 `@acme/icons`로 옮긴다(search 24/20/18, select 체크, 비밀번호 보기, 지우기, 상태 4종, 달력 화살표, 드롭다운, 정렬, DatePicker 달력). PDS_asset 원본과 대조하고, 직접 그린 것은 원본으로 바꾼다. 컨트롤 모양(Checkbox·Chip·Toggle·Select 체크)은 옮기지 않는다.
   - 필요: Figma 아이콘 원본 라이브러리 `PDS_asset`의 파일 링크(사용자에게 받기). 지금은 componentKey만 알고 fileKey를 모른다.
   - 함께 볼 것: `@acme/icons` 단독 tsconfig·타입 검사 스크립트, 빈 아이콘 데이터를 타입으로 막을지, Tag 삭제 아이콘을 Figma `icon/x_small`·`x_medium`으로 바꾸기, TopAppBar·Toast 스토리 자리표시자를 실제 아이콘(bell 등)으로.
3. 사용자가 디자인 스타일 페이지 외에 추가 자료(링크)를 주기로 했다. 받으면 분석해서 토큰 차이(아래 5번)와 함께 정리한다.
4. 다음 컴포넌트를 받는다(Figma 링크). 남은 후보: tooltip, popover, alert(Overlay), bottom tab bar, breadcrumb, pagination(Navigation), segmented(Selection), status bar.
5. 후속 후보: SearchBar 회색 채움형 변형(TopAppBar search용, Figma `search_bar` 11023:44192), TopAppBar 텍스트 버튼 오른쪽 여백 Figma 확인, List 화살표를 `arrowRight`로, 스토리마다 있는 `w-87.5` 정리(Storybook 전역 decorator), Accordion 화살표 색 디자이너 확인, TextFieldSelect '직접입력', Select 다중 선택.
6. 전체 로드맵: React 컴포넌트·Storybook → 같은 디자인의 Vue 컴포넌트와 Storybook(Nuxt) → Next(`apps/web`)·Nuxt 샘플 페이지. 토큰(`@acme/tokens`)과 아이콘 데이터(`@acme/icons`)는 공유한다.

## 4. 결정 사항과 이유
| 결정 | 이유 | 버린 대안 |
|---|---|---|
| 액션이 있는 Snackbar는 모달(Modal, BottomSheet)을 닫은 뒤 띄운다(규칙) | `showModal()` 모달 밖은 inert라 모달 위에 보여도 누르거나 포커스할 수 없다. 사용자 선택(1안) | 모달 안에 viewport 두기, 자동 portal, showModal 없이 열기 |
| Storybook 메뉴는 역할별 7그룹(Actions, Inputs, Selection, Navigation, Data Display, Feedback, Overlay) + Samples, 영어 이름 | 앞으로 만들 컴포넌트까지 고려. Navigation은 "화면이나 구역 사이를 오가는 것"(Tabs 포함), Alert는 Overlay | 그룹 없음, 한국어 이름 |
| Tabs: `Tabs` > `TabList` > `Tab` + `TabPanel`, layout scroll/fill, 수동 선택(화살표 이동, Enter·Space 선택), 스크롤 버튼은 마우스용(aria-hidden, tabIndex -1), primary 3px 선은 모든 탭에 투명하게 | Figma 가이드와 사용자 선택. TabList는 탭 줄과 패널이 상태를 공유하려고 추가 | Tabs가 탭 줄이고 패널은 id로 연결 |
| 링크식 탭은 별도 `TabNav`(nav) + `TabLink`(a, `current` → aria-current), 화살표 이동 없음 | 링크에 role=tab을 붙이면 안 된다. Figma 정의 밖의 확장(코드 주석에 기록) | `Tab`에 href, `Tabs mode="link"` |
| TopAppBar: `type` + 슬롯(`title`, `logo`, `search`, `actions`) + `onBack`/`onClose`, `<header>`·제목 `<h1>`, 고정하지 않음(sticky는 className), 제목 말줄임, popup 제목 양옆 52 비움 | 사용자 선택. 아이콘 개수는 강제하지 않고 가이드 권고(최대 2개)만 주석 | type별 판별 유니온 |
| Modal `type="full"` 헤더는 BottomSheet 헤더(SheetLayout) 그대로 | Figma Modal에는 전체 화면 타입이 없어 popup 앱 바와 연결할 근거가 없다 | TopAppBar popup으로 교체 |
| 간격(gap, padding)은 Tailwind 기본값, Figma 이름이 아니라 px 값으로 옮긴다 | 사용자 지정. Figma `gap-2`(4px) = Tailwind `gap-1` | Figma 이름 그대로 토큰화 |
| 브레이크포인트는 Figma 디자인 스타일 값(360, 768, 1024, 1280, 1440), 이름은 Tailwind(`sm`~`2xl`) 유지 | 사용자 지정. 기존 코드(`md:`)를 고칠 필요 없음 | Figma 이름(`small:` 등) |
| 아이콘: 데이터는 `@acme/icons`(프레임워크 무관, 빌드 없이 TS 원본), React는 공개 `Icon`(`@acme/ui/icon`), 크기는 14·16·18·20·24·32·40 7단계 | 사용자 선택. Vue도 같은 데이터를 쓰게 하려는 것. 크기 원본이 없으면 기준(24, 없으면 가장 큰 것)을 줄여 쓴다. Figma에는 아이콘 컴포넌트 정의가 없어 쓰는 방식은 코드가 정했다 | ui 내부 `icons/` 폴더, 아이콘별 자동 생성(아이콘이 많아지면 검토) |
| merge는 CI 성공을 확인한 뒤. 저장소는 GitHub 자동 merge가 꺼져 있다 | 사용자 지정("CI 끝나면 merge"). 세션에서 CI 폴링은 하지 않으므로 끝나면 사용자에게 받거나 다음 확인 때 merge | 자동 merge(저장소 설정 필요) |
| 이전 결정(merge commit 방식, 브랜치 삭제 5개 조건, Accordion contentInset, Snackbar 동작 등) | 유지 | `archive/2026-11-18-01.md` 4번 |

## 5. 막힌 점 / 미해결 이슈
- 문제: Figma 아이콘 원본이 별도 라이브러리 `PDS_asset`에 있어 SVG를 한 번에 받을 수 없다.
  - 시도한 것: PDS_v2에서 search_design_system으로 이름 31개와 componentKey만 확인.
  - 필요한 것: `PDS_asset` 파일 링크(사용자). 예전 메모의 search 20px 노드 `285:706`은 실제로 `icon/blank`였다. SearchBar 20px path의 원본 대조가 필요하다.
- 문제: 디자인 스타일 페이지(`4869:181080`)와 theme.css 차이(메타데이터 기준, 실제 스타일 값은 미확인).
  - 글자 크기: Figma에 Display large/small, heading-xlarge, body bold가 있고 코드에는 없다. 코드의 `label-*`, `navigation-title-medium`은 스타일 가이드에 없다. Figma heading 이름이 코드와 한 단계 어긋나는 문제와 함께 실제 크기 값을 확인해야 한다.
  - 엘리베이션: Figma는 level(-1~+4)과 Light·Dark·High-contrast 모드. 코드는 컴포넌트 이름별 그림자(`shadow-floating`, `modal`, `toast`, `toggle-handle`)와 `surface-elevated-01~03`뿐, 다크·고대비 모드 없음.
  - warning 색만 10단계(다른 색 11단계).
- 문제: ego lite가 가끔 화면을 거의 그리지 않는다(3~12fps). 이때 스크린샷이 시간 초과되고 CSS 전환·부드러운 스크롤·스크롤 이벤트가 진행되지 않아 측정이 틀린다. 측정 전에 rAF로 fps를 재고, 낮으면 사용자에게 ego 창을 앞으로 띄워 달라고 한다(창을 띄우면 75fps 안팎으로 정상).
- 미확인(이전부터 포함): Snackbar 화살표 액션으로 닫힘(데모 스토리 없음), 모달 위 Toast의 스크린리더 읽기, TopAppBar 텍스트 버튼 여백 기준, 제목 `h1`이 본문 `h1`과 겹칠 수 있음, 탭 스크롤 버튼 아이콘 색·path 원본 대조, Safari·Firefox·실기기.

## 6. 주의사항
- 건드리면 안 되는 파일·설정:
  - `packages/ui/package.json`의 `exports`와 `tsup.config.ts`의 entry: 새 컴포넌트는 둘 다에 추가한다. 내부 조각은 등록하지 않는다.
  - 공용 조각(`notice-viewport.tsx`, `overlay.tsx`, `sheet-layout.tsx`, `select-popup.tsx`, `field-input.tsx`, `field-message.tsx`, `date-utils.ts`, `email-autocomplete.tsx`, `story-parts.tsx`)과 다른 컴포넌트가 쓰는 컴포넌트(Badge, ButtonIcon, ButtonText, Card, Avatar, SearchBar 등)를 고치면 관련 스토리를 모두 확인한다. `feat/icons`가 merge되면 `icon-paths.ts` 대신 `@acme/icons`와 `icon.tsx`가 공용이다.
  - `.claude/launch.json`의 `--no-open`.
- 알려진 함정:
  - 훅을 쓰는 공개 컴포넌트는 맨 위에 `"use client";`(훅 없는 TopAppBar, Icon, ButtonIcon에는 없음).
  - `@acme/ui`는 React 18(docs)·19(web)를 모두 지원한다. 둘이 다른 타입은 `React.Ref<T>`처럼 양쪽에 맞는 타입을 쓴다.
  - `tailwind-merge`가 없어 같은 속성 클래스를 한 요소에 겹쳐 쓰지 않는다(예: `px-1`과 `pr-4`, `min-w-12`와 `min-w-0`, `shrink-0`과 `flex-1`).
  - `Icon`에 `size`를 주면 className에 `size-*`를 넣지 않는다. ButtonIcon 안에서는 `size`를 생략한다(ButtonIcon의 `[&>svg]:size-*`가 우선).
  - `@acme/icons`는 빌드 없이 TS 원본을 내보내서 `apps/web`은 `@acme/ui`와 함께 `transpilePackages`에 넣어야 한다(`feat/icons`에서 설정).
  - dts 빌드 lib가 낮아 `Array.prototype.includes`를 쓰면 빌드가 실패한다(`some` 사용). 빌드까지 돌린다.
  - turbo 검증은 `--cache=local:w`(또는 `--force`).
  - Windows 작업 복사본은 CRLF(`core.autocrlf=true`). `sed -i` 같은 셸 편집은 파일을 LF로 바꿀 수 있다(git diff에는 영향 없음). 로컬은 Windows, CI는 Linux라 파일명 대소문자를 맞춘다. 이 PC에는 `python`이 없다(스크립트는 node).
  - ego lite: 숫자 측정 우선, 필요한 화면만 스크린샷. 클릭 좌표는 대상 요소에서 직접 구한다(`[aria-hidden=true]`처럼 넓은 선택자는 Storybook 요소까지 잡는다). 사용자 TaskSpace는 건드리지 않고 별도 TaskSpace를 쓴 뒤 닫는다.
  - Storybook 포트는 고정하지 않는다. 띄우기 전에 사용 중인 포트와 실행 경로를 확인하고, 기존 서버는 종료·재사용하지 않고 비어 있는 포트로 띄운다(최근에는 6009). 6006·6007·6008은 다른 경로(`orc-PDS` 등)의 서버가 쓰고 있었다. `.claude/launch.json`은 바꾸지 않는다.
  - 스토리 id는 메뉴 그룹을 따른다(예: `feedback-snackbar--bottom`, `navigation-tabs--primary`, `navigation-topappbar--types`).
  - 긴 경로(`node_modules`)가 있는 폴더는 `git worktree remove`가 `Filename too long`으로 중간 실패할 수 있다.
- 작업 규칙(세션 합의, 새 세션에서 다시 확인):
  - 커밋·push·PR·merge·브랜치 삭제·Vercel·설정 변경은 매번 별도 승인. 지정한 커밋 메시지에 본문·trailer를 덧붙이지 않음.
  - 코드 커밋 전에는 `pre-commit-simplify`(Opus 1개) 검토.
  - 판단이 갈리는 동작·API는 구현 전에 묻는다. Figma 확인은 figma-inspector(Sonnet) 에이전트로 필요한 항목만, 구현 후 비교는 코드 값으로.
  - 미확인 항목은 통과로 쓰지 않는다. 구현자가 수집한 증거는 그렇다고 명시한다.
  - 시각 검수: 수치·토큰·간격은 코드와 DOM 측정으로 먼저, 실제 화면·아이콘·줄바꿈·겹침은 필요한 범위의 스크린샷과 직접 화면 확인으로, 전환·타이머·포커스·클릭은 실제 상호작용으로 확인한다.
  - Argon 검수와 Orca 오케스트레이션은 사용자가 명시적으로 요청할 때만 쓴다.
  - Vercel 프로젝트를 작업할 때는 프로젝트 식별 정보와 현재 설정을 먼저 다시 확인한다.
  - CI는 폴링하지 않는다. 끝났는지는 사용자에게 받거나 다음 확인 때 본다.
- 참고: `D:/orca/workspace/PDS/orc-PDS`는 같은 저장소의 다른 worktree(detached `4deb962`)로 남아 있다. 이 폴더에서는 작업하지 않는다. 정리(worktree 삭제)는 별도 승인.

## 7. 실행 방법
```bash
# 작업 폴더: D:/workspace/playground/PDS (.nvmrc = 26)
# 이 PC는 fnm으로 v26.13.1 사용. Windows는 npx.cmd.
# 설치 (feat/icons처럼 패키지가 늘면 --frozen-lockfile 없이 한 번 install해 링크한다)
fnm exec --using=26.13.1 -- npx.cmd --yes pnpm@9.9.0 install --frozen-lockfile
# 실행
fnm exec --using=26.13.1 -- npx.cmd --yes pnpm@9.9.0 dev                 # web + docs + ui watch
fnm exec --using=26.13.1 -- npx.cmd --yes pnpm@9.9.0 --filter docs exec storybook dev -p <빈 포트> -h 127.0.0.1 --no-open --ci --exact-port
# 테스트 (자동 테스트 없음, 타입·린트·빌드로 검증)
fnm exec --using=26.13.1 -- npx.cmd --yes pnpm@9.9.0 --filter @acme/ui exec tsc --noEmit
fnm exec --using=26.13.1 -- npx.cmd --yes pnpm@9.9.0 exec turbo run lint build --filter=web --filter=docs --filter=@acme/ui --cache=local:w
```

## 8. 관련 파일
- `CLAUDE.md` — 프로젝트 규칙(브레이크포인트·아이콘 관련 문장은 각 브랜치에서 수정, merge 전)
- `packages/ui/src/tabs.tsx`, `tabs.stories.tsx` — Tabs, TabList, Tab, TabPanel, TabNav, TabLink(내부 TabRow·ScrollButton)
- `packages/ui/src/top-app-bar.tsx`, `top-app-bar.stories.tsx` — TopAppBar
- `packages/ui/src/snackbar.tsx`, `snackbar.stories.tsx` — Snackbar(모달 규칙, 스토리 AfterModal)
- `apps/docs/.storybook/preview.ts` — Storybook 메뉴 그룹 순서(storySort)
- `packages/tokens/theme.css` — 토큰(`--color-text-bolder-inverse`, `--text-navigation-title-medium`, `chore/breakpoints`의 `--breakpoint-*`)
- `packages/icons/src/index.ts`, `types.ts`, `packages/ui/src/icon.tsx`, `icon.stories.tsx` — 아이콘 데이터와 Icon(`feat/icons`, merge 전). main에는 아직 `packages/ui/src/icon-paths.ts`
- `.claude/skills/pre-commit-simplify/SKILL.md` — 커밋 전 검토, `.claude/agents/figma-inspector.md` — Figma 확인
- `docs/handoff/archive/2026-11-18-01.md` — 직전 인수인계
- 관련 링크: Figma `PDS_v2`(파일 주소는 별도 관리). 노드: Tab `11359:85618`, Top app bar `11346:38074`(popup `11450:21921`), 디자인 스타일 `4869:181080`, Modal `11389:83801`(전체 화면 타입 없음), BottomSheet `11389:84676`, Snackbar `11389:82415`. 아이콘 원본 라이브러리 `PDS_asset`(파일 링크 미확보). GitHub `origin`(Private), PR #6~#11. Vercel `pds`, `pds-docs`.

## 9. 새 세션 시작 지시문
> `D:/workspace/playground/PDS`에서 docs/handoff/CURRENT.md를 읽고 현재 상태를 짧게 요약해 확인받아. `main`이 `origin/main`과 같은지, 로컬 브랜치 `chore/breakpoints`·`feat/icons`가 남아 있는지 확인해. 3번 1번(두 브랜치 push·PR)은 승인을 받은 뒤 진행하고, 커밋·push·PR·merge·브랜치 삭제·Vercel 작업은 승인 없이 하지 마.
