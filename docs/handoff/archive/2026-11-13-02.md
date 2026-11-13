# 인수인계 — 2026-11-13-02

> 새 세션은 이 문서만 읽고 바로 이어서 작업할 수 있어야 합니다.
> 접속 정보·토큰·고객사 내부 정보는 적지 않습니다. (위치만 표기: "별도 관리")

## 1. 한 줄 요약
Select overflow 수정(Argon 검수 승인)과 Node 26 기준 전환이 `test/node26-check`에 커밋돼 있다. 이 브랜치의 D 드라이브 작업 경로는 `D:/orca/workspace/PDS/orc-PDS`(사용자 지정)이고, 이 경로에서 재설치·타입 검사·lint·web/docs 빌드를 통과했다. 이 D 경로의 Claude가 주 작업 세션이고, 기존 C 환경(Claude·Argon·6007 서버, `orc-PDS`·`node26` worktree)은 종료·정리했다.

## 2. 현재 상태
관측 시각: 2026-11-13 18:00(C 환경 정리 후). 아래 포트·터미널·worker 상태는 이 시각의 관측값이다. 후속 작업 전에 반드시 다시 조회한다.

- worktree와 브랜치(모두 공용 저장소 `D:/workspace/playground/PDS/.git`의 worktree):
  | 경로 | 상태 | HEAD | 비고 |
  |---|---|---|---|
  | `D:/workspace/playground/PDS` | `main` | `f1961ad` | `origin/main`과 같음. 이번 작업 미반영 |
  | `D:/orca/workspace/PDS/orc-PDS` | `test/node26-check` | `1c7bfe1` | 현재 작업 경로. 재설치·검증 완료(17:44). `origin/test/node26-check`보다 1커밋 앞섬(`1c7bfe1`, push 안 함) |
  - C의 `orc-PDS`·`node26` worktree와 폴더는 제거했다. 로컬 브랜치 `test/orca-pds`(`60cbcb4`, 로컬 전용)는 유지한다.
- `test/node26-check` 커밋 순서: `60cbcb4`(Select overflow 수정) → `6c3b064`(`.nvmrc` 26, CI가 버전 파일을 읽게 함) → `1f34f35`(`.gitattributes`로 `.nvmrc` LF 고정) → `6667ebd`(CLAUDE.md Vercel 문장 정정) → `1c7bfe1`(인수인계 2026-11-13-01). `test/orca-pds`(`60cbcb4`)는 이 브랜치에 포함된다.
- 관측 시각의 프로세스·터미널:
  - 실행 중인 Storybook·dev 서버 없음(3000·6006·6007·6008).
  - Orca 터미널: `term_647db0a9`(Claude, D `orc-PDS`, 주 작업 세션), `term_7bc32666`(사용자, `D:/workspace/playground/PDS`). Argon 터미널 없음.
  - Argon worker 기록 `ctx_3a1083652f18`·`ctx_9a40b2b2982f`·`ctx_bd84401f2410`은 실행 자원 없이 기록만 남음(`succeeded`, liveness `unverifiable`).
  - ego lite TaskSpace: 사용자 공간(id 0)만 있음.
- 검증:
  - D `orc-PDS`(Node 26.13.1, pnpm 9.9.0, 17:44): 재설치(`--frozen-lockfile`) 후 링크·`.bin`·`.modules.yaml`이 이 경로를 가리키고, `@acme/ui` tsc, `turbo run lint --cache=local:w`, `build --filter=web --cache=local:w`, `build --filter=docs --cache=local:w` 모두 exit 0, 캐시 재사용 0. 추적 파일·lockfile 변경 없음. Storybook·브라우저는 이 경로에서 다시 확인하지 않았다.
  - 같은 커밋을 이전 D 경로(`node26`)에서 확인한 결과(Node 26.13.1, pnpm 9.9.0):
    - `pnpm install --frozen-lockfile` 통과. 주요 링크와 `.bin`이 D 경로를 가리키고, pnpm store는 `D:\.pnpm-store\v3`.
    - `@acme/ui` tsc, `turbo run lint --cache=local:w`, `build --filter=web --cache=local:w`, `build --filter=docs --cache=local:w` 모두 exit 0, 캐시 재사용 0.
    - 추적 파일·lockfile(blob `75e82a3`) 변경 없음.
  - 이전 D 경로(`node26`)의 Storybook 시험: `127.0.0.1:6008`(Node 26.13.1, `--exact-port`)로 실행해 ego lite로 확인한 뒤 종료 완료.
    - 매니저와 스토리 목록(스토리 202개).
    - Select overflow 8개 시나리오를 실제 클릭·Esc로 확인: popover, fixed, 기준 박스와 왼쪽·너비 차이 0, 간격 0, 보이는 항목 전부, 화면 아래에서 위로 열림, 모달 Esc 두 번.
    - Card 렌더와 링크·버튼 클릭. Accordion 클릭 시 `aria-expanded` 전환.
    - `console.error` 0건.
  - **Accordion 실제 펼침·닫힘 화면과 애니메이션은 미확인.** 클릭 후 패널의 CSS 전환이 진행되지 않았다(진행 시간 0, rAF 500ms에 1회). C(6007, Node 20)와 D(6008, Node 26)에서 같은 현상이 재현됐고, D 이전·Node 26에만 한정된 문제라는 근거는 없다. 브라우저 도구의 화면 갱신 제한이 의심되지만 원인은 확정하지 않았다. 원인 수정은 하지 않았다.
  - 이전부터: Select(`60cbcb4`)는 Node 20에서 tsc·lint·web 빌드 통과, ego lite 재현·회귀 확인, Argon 최종 검수 approved(snapshot `97df693…`, 이전 승인 `f2fe3e4d…`). C `node26`에서도 Node 26 검증을 통과했다.
  - 원격: GitHub Actions CI는 `pull_request`와 `main` push에서만 돌아 아직 실행되지 않았다(Node 26 CI 미검증). Vercel Preview는 3개 프로젝트 모두 차단(5번).
  - 자동 테스트는 없고 lint·빌드·타입체크·Storybook 확인으로 검증한다.
- 완료한 것:
  - [x] Select overflow 해결: Select, TextFieldSelect, Calendar 년·월 목록을 `popover="manual"` + fixed 좌표로 top layer에 연다(`select-popup.tsx`의 `useTopLayerList`). 재현 스토리 `Samples/SelectOverflow`.
  - [x] Node 26 LTS 기준 전환(로컬): `.nvmrc`(`26`), CI `node-version-file: .nvmrc`, `.gitattributes`(`.nvmrc text eol=lf`), CLAUDE.md 갱신. `engines`·`@types/node`·lockfile은 바꾸지 않음.
  - [x] D 작업 경로 `D:/orca/workspace/PDS/orc-PDS`에 `test/node26-check` 연결, 재설치·검증.
  - [x] C 환경 종료·정리: C Claude·Argon·6007 서버 종료, C `orc-PDS`·`node26` worktree와 폴더 제거.
  - [x] PDS 프로젝트의 Orca 외부 worktree 표시를 `show`로 변경(D worktree가 Orca 목록에 보임).
  - [x] Orca + Antigravity Argon 검수 흐름 시험(Ping, 실제 검수 2회 approved, ego lite 연결 시험).
  - (그 이전: Card, Accordion, 커밋 전 검토 스킬 등은 `archive/2026-11-12-03.md`)
- 진행 중인 것:
  - [ ] 원격 반영 보류: Vercel 차단 사유 확인 대기, `1c7bfe1` push와 PR·merge 미결정
  - [ ] 필요할 때 D 경로에서 Storybook 서버·Argon 새로 시작: 미결정

## 3. 다음에 할 일 (우선순위 순)
1. 시작할 때 2번의 프로세스·터미널·worktree 상태를 다시 조회한다(문서 값은 17:30 관측값).
2. 필요할 때 D 경로에서 Storybook 서버와 Argon을 새로 시작한다(별도 승인).
3. Vercel 차단 사유와 도메인 연결 결과를 받는다. 그 전에는 Git 계정·커밋 작성자 변경, amend·rebase·force push, 빈 커밋, Vercel 설정 변경·재배포, PR·merge를 하지 않는다.
4. 브랜치 통합 방식을 정한다. `test/node26-check`로 PR을 만들면 Node 26 CI가 처음 돈다.
5. 기록만 남은 Argon worker 3개의 처리를 정한다(`worker-abandon`은 기록 정리가 아니라 fence라 쓰지 않았다).
6. 다음 컴포넌트를 정해 받는다(Figma 노드 링크 포함). 절차: Figma·범위 확인과 모호한 점 질문 → 구현 → `pre-commit-simplify` → 검증 → Argon 검수(최초 1회 + 재검수 최대 2회) → 커밋 승인.
7. (후보, 이전부터) status bar, top app bar, Tab. Figma 아이콘 에셋 수령 여부. Accordion 화살표 색 디자이너 확인. TextFieldSelect '직접입력'·Select 다중 선택. `apps/web` 페이지에서 컴포넌트 사용.

## 4. 결정 사항과 이유
| 결정 | 이유 | 버린 대안 |
|---|---|---|
| Select 계열 목록은 Popover API(`popover="manual"`) + fixed 좌표 | Modal·BottomSheet가 `showModal()`로 top layer에 있어 `body` 포털로는 안 보임 | body 포털, dialog 안 포털 |
| 기준 박스 명시(`anchorRef`): Select 필드 박스, TextFieldSelect 필드 박스 전체, Calendar 헤더 | Calendar wrapper가 `display: contents`라 크기 0, 목록 폭을 디자인과 맞춤 | 트리거 기준 |
| Popover 경로는 2px 겹침 없이 연다(Figma와 다름, 주석에 기록) | 사용자 승인. top layer라 트리거 테두리 위 겹침 처리 불가 | Figma 그대로 |
| 바깥 스크롤·창 크기 변경 시 닫고 목록 안 스크롤은 유지 | fixed 좌표가 어긋나지 않게 | 위치 갱신 |
| `listBase`·`useListPlacement`·absolute 유지 | SearchBar·이메일 자동완성이 같이 쓰고, Popover 미지원 폴백 | 전역 변경 |
| Node 기준 `.nvmrc`(`26`), CI `node-version-file` | Node 20은 2026-04-30 EOL, 26은 Active LTS, Vercel도 26.x 지원 | Node 24, `engines` |
| `engines`·`@types/node`는 바꾸지 않음 | 없어도 26에서 통과, lockfile 변경 회피 | `>=26`, 상향 |
| `.nvmrc`만 LF 고정, 별도 커밋 | `core.autocrlf=true`에서 CRLF가 되는 것을 막음 | amend, 전체 renormalize |
| D 경로는 Orca Workspace folder(`D:/orca/workspace`, 프로젝트별 폴더)에 맞춤 | Orca 설정과 일치 | `D:/workspace/playground/PDS-worktrees/…` |
| D에 detached로 먼저 만들어 검증한 뒤 브랜치를 넘기고, C는 detached로 보존 | 기존 환경을 지우지 않고 확인. 같은 브랜치는 두 worktree에서 동시에 checkout 불가 | C 먼저 삭제, `git worktree move` |
| turbo 검증은 `--cache=local:w` | 캐시를 읽지 않고 원격 캐시를 쓰지 않음. `--force`와 `--cache`는 함께 쓸 수 없음 | `--force --cache=local:rw` |
| PDS 프로젝트만 외부 worktree 표시 `show` | D worktree를 Orca 목록에 보이게 | 전역 설정 변경 |
| 커밋 전 검토는 Opus 에이전트 1개, Figma 확인은 figma-inspector(Sonnet) | 사용자 지정, 토큰 절약(상세는 `archive/2026-11-12-03.md`) | Sonnet 4개 등 |

## 5. 막힌 점 / 미해결 이슈
- 문제: Vercel 배포 차단.
  - `pds`, `pds-docs`, `pds-bxmx` 모두 "Deployment was blocked". `main`(`f1961ad`)에서도 같고, `pds-docs`는 "GitHub couldn't verify an account for the commit."
  - 추측되는 원인: 커밋 작성자 계정 연결 문제(미확인).
  - 필요한 것: 사용자가 Vercel에서 차단 사유와 도메인 연결 확인.
  - 확인된 것(사용자): Storybook 프로젝트는 Root `apps/docs`, Build `pnpm build`, Output `storybook-static`, Node 26.x, 루트 밖 소스 포함. 도메인 `pds-docs-beta.vercel.app`(프로젝트 이름이 아니라 도메인).
  - 미확인: `pds`, `pds-bxmx` 용도. `pds-bxmx` 삭제는 확인되지 않았다(완료 아님). `apps/web`용 프로젝트 존재 여부.
- 문제: Node 26 CI와 Vercel 실제 빌드 미검증(로컬만 통과).
- 문제: Argon. 과거 검수는 approved. 기존 C Argon 터미널은 닫았고, 관련 Dispatch 3개는 기록만 남았다(`unverifiable`). 다시 쓰려면 D 경로에서 새로 시작한다. Argon의 `orca orchestration send`·`ego-browser`는 sandbox 밖 실행 승인(`BypassSandbox`)이 매번 필요하고, 이 승인 대기는 Orca escalation으로 오지 않는다.
- 문제: 브라우저 확인 한계. ego lite에서 휠 입력과 CSS 애니메이션이 진행되지 않는 현상이 C·D 모두에서 있었다(원인 미확정). Select 휠 동작과 Accordion 애니메이션은 화면 기준 미확인. Safari·Firefox·실기기·실제 창 크기 변경도 미확인. Popover 미지원 브라우저는 여전히 잘림(지원 브라우저 정책 미정).
- 문제(이전부터): Figma 아이콘 SVG path를 받지 못함(만료형 에셋 URL만 옴). Figma 제목 크기 이름이 theme.css와 한 단계 어긋남(Figma heading/small 18 = `text-heading-xsmall`). CLAUDE.md 3·9줄의 Vercel 표현은 그대로(apps/web 프로젝트 여부 미확인).

## 6. 주의사항
- 건드리면 안 되는 파일·설정:
  - `packages/ui/package.json`의 `exports`와 `tsup.config.ts`의 entry: 새 컴포넌트는 둘 다에 추가한다.
  - 공용 조각(`overlay.tsx`, `sheet-layout.tsx`, `select-popup.tsx`, `field-input.tsx`, `field-message.tsx`, `date-utils.ts`, `icon-paths.ts`, `email-autocomplete.tsx`, `story-parts.tsx`)과 다른 컴포넌트가 쓰는 컴포넌트(Badge는 List·Avatar, ButtonIcon은 TagList, Card는 List·DataCell 샘플)를 고치면 관련 스토리를 모두 확인한다. `select-popup.tsx`의 `listBase`·`listPlacement`는 SearchBar·이메일 자동완성도 쓴다.
  - `.claude/launch.json`의 `--no-open`.
  - 사용자 소유: 6006 포트, 사용자 터미널(`term_04722580`, `term_7bc32666`), ego lite 사용자 TaskSpace(id 0).
  - 보존 중: 현재 D Claude `term_647db0a9`, 로컬 브랜치 `test/orca-pds`. 종료·삭제는 별도 승인.
- 알려진 함정:
  - 훅을 쓰는 공개 컴포넌트는 맨 위에 `"use client";`.
  - `tailwind-merge`가 없어 같은 속성 클래스를 겹쳐 쓰지 않는다(방향별 색 `border-r-*`처럼 나눔).
  - dts 빌드 lib가 낮아 `Array.prototype.includes`를 쓰면 `pnpm build`가 실패한다(`some` 사용). `tsc --noEmit`만으로는 못 잡으므로 빌드까지 돌린다.
  - turbo는 worktree 사이에 캐시가 섞일 수 있어 검증은 `--cache=local:w`(또는 `--force`)로 돌린다.
  - Storybook 확인은 6006(사용자)이 아닌 포트로 띄운다. 강제 종료 뒤 `apps/docs/node_modules/.cache/storybook/.../dev-server/` 캐시 파일이 깨지면 그 파일만 지운다.
  - 화면 확인은 ego lite, 숫자 측정 우선. ego 선택자는 top layer(popover) 안 option을 찾지 못하므로 좌표 클릭을 쓰고, 실제 입력과 DOM 측정을 구분해 기록한다.
  - 같은 브랜치는 두 worktree에서 동시에 checkout할 수 없다. 옮길 때는 한쪽을 detached로 둔다.
  - pnpm `node_modules`는 절대 경로 junction을 써서 폴더를 옮기면 다시 설치해야 한다. store는 D worktree에서 `D:\.pnpm-store\v3`.
  - 로컬은 Windows(`core.autocrlf=true`), CI는 Linux. 파일명 대소문자를 맞춘다.
  - agy 1.5.7 기본 Agent Mode는 Auto라 workspace 파일 수정을 승인 없이 허용한다. Argon 검수의 읽기 전용은 spec 지시와 전후 해시 비교로만 보장된다.
- 영구 규칙과 일회성 승인:
  - 영구(저장소): `CLAUDE.md`, `.claude/skills/pre-commit-simplify/SKILL.md`, `.claude/agents/figma-inspector.md`.
  - 세션 합의(영구 규칙 아님, 새 세션에서 다시 확인): 커밋·push·merge·PR·Vercel·설정 변경은 매번 별도 승인. 지정한 커밋 메시지에 본문·trailer를 덧붙이지 않음. Argon worker spec에는 한국어 규칙·ego lite 규칙·검수 전용 규칙을 넣고, 같은 브라우저를 동시에 조작하지 않으며, 검수 중에는 Claude가 코드·브라우저·서버를 바꾸지 않음.
  - 소진된 일회성 승인: Select·Node 설정·`.gitattributes`·CLAUDE.md 정정·인수인계 2026-11-13-01 커밋, `test/node26-check` push(`6667ebd`까지), D detached worktree 2개 생성, PDS 외부 worktree 표시 `show`, D `node26` 설치·검증·Storybook 시험, node26 브랜치 연결, 이 문서 저장, D 작업 경로 이동과 재설치·검증.

## 7. 실행 방법
```bash
# D 작업 경로: D:/orca/workspace/PDS/orc-PDS (.nvmrc = 26)
# 이 PC는 fnm default v26.13.0, v26.13.1·v20.20.2도 설치(default·alias·PATH는 바꾸지 않음). Windows는 npx.cmd.
fnm exec --using=26.13.1 -- npx.cmd --yes pnpm@9.9.0 install --frozen-lockfile
# 검증 (자동 테스트 없음)
fnm exec --using=26.13.1 -- npx.cmd --yes pnpm@9.9.0 --filter @acme/ui exec tsc --noEmit
fnm exec --using=26.13.1 -- npx.cmd --yes pnpm@9.9.0 exec turbo run lint --cache=local:w
fnm exec --using=26.13.1 -- npx.cmd --yes pnpm@9.9.0 exec turbo run build --filter=web --cache=local:w   # ui dts 빌드까지
fnm exec --using=26.13.1 -- npx.cmd --yes pnpm@9.9.0 exec turbo run build --filter=docs --cache=local:w  # Storybook 정적 빌드
# Storybook dev (6006·6007 피해서, 포트 충돌 시 바로 종료)
fnm exec --using=26.13.1 -- npx.cmd --yes pnpm@9.9.0 --filter docs exec storybook dev -p 6008 -h 127.0.0.1 --no-open --ci --exact-port
```

## 8. 관련 파일
- `CLAUDE.md` — 프로젝트 규칙(Node 기준, Storybook Vercel 프로젝트 설명 포함)
- `packages/ui/src/*.tsx` — 컴포넌트, `*.stories.tsx` — 스토리, `*-samples.stories.tsx` — Figma 샘플 화면
- `packages/ui/src/select-popup.tsx` — `useTopLayerList`(Popover 경로), `listBase`·`useListPlacement`(absolute 경로)
- `packages/ui/src/select.tsx`, `text-field-select.tsx`, `calendar.tsx` — 기준 박스(`anchorRef`) 연결
- `packages/ui/src/select-overflow.stories.tsx` — 재현 스토리 `Samples/SelectOverflow`
- `packages/ui/src/card.tsx`, `accordion.tsx` — 직전 추가 컴포넌트
- `packages/tokens/theme.css` — 디자인 토큰
- `.nvmrc`, `.gitattributes`, `.github/workflows/ci.yml` — Node 기준과 CI(lint, build)
- `.claude/skills/pre-commit-simplify/SKILL.md` — 커밋 전 검토(Opus 1개), `.claude/agents/figma-inspector.md` — Figma 확인(Sonnet)
- `docs/handoff/archive/2026-11-13-01.md` — 직전 인수인계(D 이전 계획 단계), `archive/2026-11-12-03.md` — Card·Accordion 시점
- 관련 링크: Figma `PDS_v2`(파일 주소는 별도 관리, Card `11431:48821`, Accordion `11389:85318`). GitHub `origin`(Private). Vercel 프로젝트·도메인은 5번.

## 9. 새 세션 시작 지시문
> docs/handoff/CURRENT.md를 읽고 현재 브랜치·완료·미확인·보류 사항을 짧게 요약해. 다음 컴포넌트 후보와 작업 브랜치 계획을 제시하고 승인을 기다려. PR·merge·Vercel 작업은 별도 승인 없이 하지 마.
