# 인수인계 — 2026-11-18-01

> 새 세션은 이 문서만 읽고 바로 이어서 작업할 수 있어야 합니다.
> 접속 정보·토큰·고객사 내부 정보는 적지 않습니다. (위치만 표기: "별도 관리")

## 1. 한 줄 요약
Node 26 전환, Toast, Accordion 간격 수정, Snackbar를 모두 main에 merge했다(PR #1~#4, 기준 `4deb962`). 이 문서는 PR #5로 merge돼 현재 main은 `6fd48b6`이다. Vercel Production 정상화는 이전 세션에서 확인했다고 전달받은 이력이다. 작업 폴더를 원본 `D:/workspace/playground/PDS`로 옮겨 최신화·설치·빌드까지 마쳤고, 다음 컴포넌트를 받을 차례다.

## 2. 현재 상태
- 작업 폴더: `D:/workspace/playground/PDS` (Claude 앱 단독 작업)
- 브랜치: `main` = `origin/main`. 진행 중인 기능 브랜치는 없음. 인수인계 문서용 병합 완료 브랜치 `docs/handoff-2026-11-18`(`925b8f8`)이 로컬·원격에 남아 있음(삭제 미승인)
- 마지막 커밋: `6fd48b6` (Merge PR #5, 이 인수인계 문서). 컴포넌트 작업의 기준 커밋은 `4deb962`(Merge PR #4)
- 빌드/테스트: 통과. 원본 폴더에서 Node 26.13.1·pnpm 9.9.0으로 `install --frozen-lockfile`, `@acme/ui` tsc, `turbo run lint build --filter=web --filter=docs` 확인. 원격 CI(lint, build)도 main에서 통과. 최신 CI는 `6fd48b6` main push에서 성공
- 배포(이전 세션에서 확인했다고 전달받은 이력이며, 이번 세션에서 대시보드는 확인하지 않음): Vercel `pds`(Root `apps/web`)와 `pds-docs`(Root `apps/docs`, 도메인 `pds-docs-beta.vercel.app`) Production 배포 완료. 예전 "Deployment was blocked"는 커밋 작성자 계정 연결 문제로 추정되며 11-13부터 해소. `pds-bxmx`는 삭제됨
- 완료한 것 (모두 merge commit 방식):
  - [x] PR #1: Node 26 기준 전환(`.nvmrc`, `.gitattributes`), Select 계열 드롭다운 top layer(overflow 부모에서 안 잘림)
  - [x] PR #2: Toast(`ToastViewport` + `Toast`)
  - [x] PR #3: Accordion 열린 항목 여백을 Figma에 맞춤, `contentInset` prop, 스토리 `WithIcon`·`ContentInset`, 스토리 폭 `w-87.5`로 통일
  - [x] PR #4: Snackbar(`SnackbarViewport` + `Snackbar`), Toast·Snackbar 공용 내부 조각 `notice-viewport.tsx`, `icon-paths.ts`에 `arrowRightPath`, Select 스토리 폭 주석 정정
  - [x] 사용한 브랜치(`test/node26-check`, `feat/toast`, `fix/accordion-spacing`, `feat/snackbar`) 원격·로컬 삭제
- 진행 중인 것: 없음
- 남은 로컬 브랜치: `test/orca-pds`(`60cbcb4`, PR 없음, 내용은 main에 포함). 브랜치 규칙상 삭제 대상이 아니라 보존 중. `docs/handoff-2026-11-18`은 위 브랜치 항목 참고

## 3. 다음에 할 일 (우선순위 순)
1. 다음 컴포넌트와 Figma 노드 링크를 받는다. 디자인과 기존 구현을 확인한 뒤 범위와 브랜치 이름을 제안하고, 승인 후 main 기준 `feat/<이름>`으로 시작한다.
2. 미확인 시각 항목을 Vercel `pds-docs`나 Storybook에서 확인한다: Snackbar·Toast 실제 화면(색, 그림자, 말줄임표, 모달 위 겹침), 0.2초 나타남·사라짐 전환, Accordion 높이 전환, Snackbar 키보드 포커스 멈춤, 화살표 버튼 클릭 닫힘.
3. 후보 작업:
   - List의 화살표(`list.tsx` `ArrowIcon`, `chevronDownPath` 회전)를 Figma 원본 `arrowRightPath`로 바꾸기
   - Storybook 전역 viewport·decorator를 정해 스토리마다 있는 `w-87.5` 정리
   - `test/orca-pds` 처리(예외 삭제 여부)
   - 이전부터의 후보: status bar, top app bar, Tab, TextFieldSelect '직접입력', Select 다중 선택, Figma 아이콘 에셋 수령, Accordion 화살표 색 디자이너 확인
4. 전체 로드맵: React 컴포넌트·Storybook → 같은 디자인의 Vue 컴포넌트와 Storybook(Nuxt 쪽) → Next(`apps/web`)·Nuxt 샘플 페이지. 토큰(`@acme/tokens`)은 공유한다.

## 4. 결정 사항과 이유
| 결정 | 이유 | 버린 대안 |
|---|---|---|
| PR은 merge commit 방식으로 merge | 커밋 해시가 유지되어 이어진 브랜치를 rebase할 필요가 없음 | squash, rebase merge |
| 브랜치 삭제는 5개 조건(PR Merged, 대상 반영, 미병합 커밋 0, 향하는 열린 PR 없음, 사용 중인 worktree 없음)을 확인·보고하고 승인 후 원격·로컬 삭제. main과 장기 운영 브랜치는 삭제 금지 | 사용자 규칙 | merge 때 자동 삭제(`--delete-branch`) |
| Vercel `pds`(apps/web)는 유지 | 로드맵의 Next 샘플 페이지 배포용 | 삭제 |
| Accordion `contentInset`(기본 true): medium 본문에 헤더와 같은 좌우 16을 줘 헤더 내용(아이콘 또는 제목) 위치에 맞춤. false면 Figma처럼 x=0 | Figma 시안은 본문이 x=0이라 화면 전체 폭 목록에서 화면 끝에 붙음. 시안 본문이 자리표시자라 디자이너 확인 전까지 맞춤을 기본으로 | Figma 그대로만 지원 |
| Accordion 열린 항목의 Figma "아래 4px 없음"은 본문 아래 여백에서 4px을 빼서 맞춤(large 20+4, medium 16+4) | 열고 닫을 때 높이가 튀지 않게 | 열릴 때 항목 아래 padding 제거 |
| Accordion 항목 1px 차이(위 구분선이 높이에 더해짐)는 그대로 | 고치려면 3px 같은 임의값이 필요함. 사용자 결정 | `pt-[3px]` |
| Snackbar: 기본 bottom(top 선택 가능), `role="alert"`, 한 번에 하나, 자동 닫힘 5초(`duration={null}`이면 끔), 마우스·포커스가 있으면 멈추고 벗어나면 처음부터 다시 5초, 액션(`type: "button" \| "arrow"`) 누르면 onClick 후 onClose, 폭은 좌우 20 안에서 최대 350, 닫기(X) 없음 | 사용자 결정, Figma 가이드 | Toast와 같은 3초, 액션 후 쓰는 쪽이 닫기 |
| Snackbar 화살표 아이콘 20px(Figma 24), 제목 줄바꿈, Figma 숨김 레이어 date·보조 텍스트 미구현 | 기존 `ButtonIcon` small 기준과 일관성. 나머지는 Figma에 쓰임새 정의 없음 | 24px 전용 버튼 |
| Toast·Snackbar의 top layer·위치·전환을 내부 조각 `notice-viewport.tsx`로 공용화(Toast 공개 API·최종 클래스 불변) | 같은 로직 중복 제거. 사용자 결정 | Snackbar 전용 복사 |
| 스토리 감싸는 폭 `w-87.5`(350 = 390 - 좌우 그리드 여백 20) | Figma 샘플 화면 안 인스턴스 폭 기준(Select `11365:40580` 등). 컴포넌트 variant 프레임 폭(360, 342)은 기준이 아님 | `w-90`(360) |
| 이전 결정(Select Popover, Node 26, `--cache=local:w`, 검토·Figma 에이전트 등) | 유지 | `archive/2026-11-13-03.md` 4번 |

## 5. 막힌 점 / 미해결 이슈
- 문제: Snackbar·Toast·Accordion의 시각 확인 미완료.
  - 시도한 것: ego lite로 DOM 수치·동작 측정(자동 닫힘 5,007ms, 멈춤 후 5,001ms, top layer 순서, Toast 회귀 등 통과). 별도 코드 검수도 approved.
  - 추측되는 원인: ego lite에서 스크린샷이 시간 초과되고 CSS 전환이 진행되지 않음.
  - 필요한 것: 사람이 실제 화면(Vercel `pds-docs` 또는 Storybook)으로 확인.
- 문제: Snackbar 2줄 변형 높이 111(Figma 110). CSS 합산(테두리 2 + 패딩 40 + 24 + 45)은 111. Figma 테두리 처리 차이로 추정. 낮음, 그대로 둠.
- 문제(이전부터): Safari·Firefox·실기기 미확인. Figma 아이콘 SVG path는 만료형 에셋 URL로만 옴(arrow-right는 확보). Figma 제목 크기 이름이 theme.css와 한 단계 어긋남(Figma heading/small 18 = `text-heading-xsmall`).

## 6. 주의사항
- 건드리면 안 되는 파일·설정:
  - `packages/ui/package.json`의 `exports`와 `tsup.config.ts`의 entry: 새 컴포넌트는 둘 다에 추가한다. 내부 조각은 등록하지 않는다.
  - 공용 조각(`notice-viewport.tsx`, `overlay.tsx`, `sheet-layout.tsx`, `select-popup.tsx`, `field-input.tsx`, `field-message.tsx`, `date-utils.ts`, `icon-paths.ts`, `email-autocomplete.tsx`, `story-parts.tsx`)과 다른 컴포넌트가 쓰는 컴포넌트(Badge, ButtonIcon, ButtonText, Card, Avatar 등)를 고치면 관련 스토리를 모두 확인한다.
  - `.claude/launch.json`의 `--no-open`.
- 알려진 함정:
  - 훅을 쓰는 공개 컴포넌트는 맨 위에 `"use client";`.
  - `@acme/ui`는 React 18(docs)·19(web)를 모두 지원한다. `useRef` 반환 타입처럼 둘이 다른 타입은 `React.Ref<T>`처럼 양쪽에 맞는 타입을 쓴다.
  - `tailwind-merge`가 없어 같은 속성 클래스를 겹쳐 쓰지 않는다.
  - dts 빌드 lib가 낮아 `Array.prototype.includes`를 쓰면 빌드가 실패한다(`some` 사용). 빌드까지 돌린다.
  - turbo 검증은 `--cache=local:w`(또는 `--force`).
  - Windows 작업 복사본은 CRLF(`core.autocrlf=true`)라 `prettier --check`가 거짓 경고를 낼 수 있다. LF로 바꾼 내용으로 확인한다. `select.stories.tsx`에는 원래부터 Prettier 줄 길이 위반이 있다(범위 밖).
  - 로컬은 Windows, CI는 Linux. 파일명 대소문자를 맞춘다. 이 PC에는 `python`이 없다.
  - ego lite: 숫자 측정 우선, 스크린샷은 시간 초과될 수 있다. CSS 전환이 멈춰 있으므로 위치는 transform 영향 없는 상자·offset으로, 열림 상태는 클래스로 판정한다. 사용자 TaskSpace는 건드리지 않고 별도 TaskSpace를 쓴 뒤 닫는다.
  - Storybook 포트는 고정 제한이 없다. 띄우기 전에 포트 사용 여부와 그 서버의 실행 경로를 확인하고, 기존 서버는 임의로 종료하거나 재사용하지 않는다. 사용 중이면 비어 있는 다른 포트로 띄운다. `.claude/launch.json`은 바꾸지 않는다.
  - 긴 경로(`node_modules`)가 있는 폴더는 `git worktree remove`가 `Filename too long`으로 중간 실패할 수 있다.
- 작업 규칙(세션 합의, 새 세션에서 다시 확인):
  - 커밋·push·PR·merge·브랜치 삭제·Vercel·설정 변경은 매번 별도 승인. 지정한 커밋 메시지에 본문·trailer를 덧붙이지 않음.
  - 코드 커밋 전에는 `pre-commit-simplify`(Opus 1개) 검토.
  - 판단이 갈리는 동작·API는 구현 전에 묻는다. Figma 확인은 figma-inspector(Sonnet) 에이전트로 한다.
  - 미확인 항목은 통과로 쓰지 않는다. 구현자가 수집한 증거는 그렇다고 명시한다.
  - 시각 검수: 수치·토큰·간격은 코드와 DOM 측정으로 먼저 확인하고, 실제 화면·아이콘·줄바꿈·겹침은 필요한 범위의 스크린샷과 직접 화면 확인으로 검증한다. 전환·타이머·포커스·클릭은 실제 상호작용으로 확인한다. 반복 캡처만 줄이며, 도구나 Figma 접근이 없어 못 한 것은 미확인으로 남긴다.
  - Argon 검수와 Orca 오케스트레이션은 사용자가 명시적으로 요청할 때만 쓴다.
  - Vercel 프로젝트를 작업할 때는 프로젝트 식별 정보와 현재 설정을 먼저 다시 확인한다.
- 참고: `D:/orca/workspace/PDS/orc-PDS`는 같은 저장소의 다른 worktree(detached `4deb962`)로 남아 있다. 이 폴더에서는 작업하지 않는다. 정리(worktree 삭제)는 별도 승인.

## 7. 실행 방법
```bash
# 작업 폴더: D:/workspace/playground/PDS (.nvmrc = 26)
# 이 PC는 fnm으로 v26.13.1 사용. Windows는 npx.cmd.
# 설치
fnm exec --using=26.13.1 -- npx.cmd --yes pnpm@9.9.0 install --frozen-lockfile
# 실행
fnm exec --using=26.13.1 -- npx.cmd --yes pnpm@9.9.0 dev                 # web + docs + ui watch
fnm exec --using=26.13.1 -- npx.cmd --yes pnpm@9.9.0 --filter docs dev   # Storybook만
# 테스트 (자동 테스트 없음, 타입·린트·빌드로 검증)
fnm exec --using=26.13.1 -- npx.cmd --yes pnpm@9.9.0 --filter @acme/ui exec tsc --noEmit
fnm exec --using=26.13.1 -- npx.cmd --yes pnpm@9.9.0 exec turbo run lint build --filter=web --filter=docs --cache=local:w
```

## 8. 관련 파일
- `CLAUDE.md` — 프로젝트 규칙
- `packages/ui/src/snackbar.tsx`, `snackbar.stories.tsx` — Snackbar(스토리 Variants, Bottom, Top, NoAutoClose, OverModal)
- `packages/ui/src/notice-viewport.tsx` — Toast·Snackbar 공용 내부 조각(`useTopLayer`, 위치, 전환)
- `packages/ui/src/toast.tsx`, `toast.stories.tsx` — Toast
- `packages/ui/src/accordion.tsx`, `accordion.stories.tsx` — Accordion(`contentInset`)
- `packages/ui/src/icon-paths.ts` — 공용 아이콘 경로(`closeIconPath`, `arrowRightPath`, `chevronDownPath`)
- `packages/tokens/theme.css` — 디자인 토큰(`--shadow-toast`, `--grid-margin` 등)
- `.nvmrc`, `.gitattributes`, `.github/workflows/ci.yml` — Node 기준과 CI(lint, build)
- `.claude/skills/pre-commit-simplify/SKILL.md` — 커밋 전 검토, `.claude/agents/figma-inspector.md` — Figma 확인
- `docs/handoff/archive/2026-11-13-03.md` — 직전 인수인계
- 관련 링크: Figma `PDS_v2`(파일 주소는 별도 관리). 노드: Snackbar `11389:82415`, Toast `11389:81764`, Accordion `11389:85318`, Select `11365:39756`, Text field `11359:89991`. GitHub `origin`(Private), PR #1~#4. Vercel `pds`, `pds-docs`.

## 9. 새 세션 시작 지시문
> `D:/workspace/playground/PDS`에서 docs/handoff/CURRENT.md를 읽고 현재 상태를 짧게 요약해 확인받아. `main`이 `origin/main`과 같은지 확인하고, 다음 컴포넌트와 Figma 링크를 받으면 디자인과 기존 구현을 확인한 뒤 범위와 브랜치 이름을 제안해. 커밋·push·PR·merge·브랜치 삭제·Vercel 작업은 승인 없이 하지 마.
