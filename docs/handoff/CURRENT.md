# 인수인계 — 2026-11-13-03

> 새 세션은 이 문서만 읽고 바로 이어서 작업할 수 있어야 합니다.
> 접속 정보·토큰·고객사 내부 정보는 적지 않습니다. (위치만 표기: "별도 관리")

## 1. 한 줄 요약
Toast(`ToastViewport` + `Toast`)를 `feat/toast`에 구현·검증하고 Argon 검수 approved 후 커밋, push까지 했다. 작업 환경은 D 경로(`D:/orca/workspace/PDS/orc-PDS`)의 Claude 한 세션과 같은 경로의 Argon worker 하나로 정리돼 있다. main 통합과 Vercel은 보류 중이다.

## 2. 현재 상태
관측 시각: 2026-11-13 18:55. 아래 포트·터미널·worker 상태는 이 시각의 관측값이다. 후속 작업 전에 반드시 다시 조회한다.

- 브랜치(공용 저장소 `D:/workspace/playground/PDS/.git`, worktree 2개):
  | 브랜치 | HEAD | 원격 | 비고 |
  |---|---|---|---|
  | `feat/toast` | `c670096` | `origin/feat/toast`와 같음 | 현재 작업 경로 `D:/orca/workspace/PDS/orc-PDS`(Orca 표시 이름 `orc-PDS`) |
  | `test/node26-check` | `b0a9375` | `origin`과 같음 | `feat/toast`의 기준. Select 수정·Node 26 전환·인수인계 커밋 |
  | `main` | `f1961ad` | `origin/main`과 같음 | `D:/workspace/playground/PDS`(원본). 이번 작업들 미반영 |
  | `test/orca-pds` | `60cbcb4` | 로컬 전용 | 유지(내용은 `test/node26-check`에 포함) |
- 커밋 흐름: `f1961ad`(main) → `60cbcb4` Select overflow → `6c3b064` `.nvmrc` 26 → `1f34f35` `.gitattributes` → `6667ebd` CLAUDE.md Vercel 정정 → `1c7bfe1` 인수인계 → `b0a9375` D 이전 인수인계 정리 → `c670096` Toast(`feat/toast`).
- 프로세스·터미널(관측값):
  - Storybook dev: 6008(D 경로, Node 26.13.1). 3000·6006·6007은 대기 서버 없음.
  - Orca 터미널: `term_647db0a9`(Claude, 주 작업 세션), `term_8078a65e`(Argon, antigravity `gemini-4-argon-medium`, keep-open), `term_7bc32666`(사용자, 원본 경로).
  - Argon: Run `run_9f1a30a8a117`, 최근 Dispatch `ctx_cdd89cad5b3f`(Toast 검수, succeeded, liveness live). 다음 검수는 `orca orchestration send --to dispatch:ctx_cdd89cad5b3f`.
  - 과거 C Argon 기록 `ctx_3a1083652f18`·`ctx_9a40b2b2982f`·`ctx_bd84401f2410`은 실행 자원 없이 기록만 남음.
- 검증(Toast, `feat/toast`):
  - `@acme/ui` tsc, `turbo run lint`, `build --filter=web`, `build --filter=docs`(모두 `--cache=local:w`) exit 0, 캐시 재사용 0. `dist/toast.mjs`에 `"use client"` 유지. docs 빌드의 sourcemap 경고는 `"use client"` 컴포넌트 전체에 원래 있던 것.
  - ego lite 숫자 측정: Figma 수치·색·그림자 일치, 높이 54.5(Figma 55, 줄높이 22.5 때문), 화면 끝 40·가운데·쌓임 간격 12, 말줄임, 3초 뒤 닫힘, top layer에서 모달 dialog보다 위, 새 토스트를 올려도 기존 토스트 재전환 없음.
  - `pre-commit-simplify`(Opus 1개) 반영, Argon 최초 검수 approved(지적 없음, 브라우저 측정은 sandbox 네트워크 차단으로 미확인). 검수 전후 변경 해시 동일.
  - 원격 CI는 PR·main push에서만 돌아 아직 미실행. 이번 push로 Vercel Preview 시도가 생겼을 수 있음(대시보드 미확인).
- 완료한 것:
  - [x] C 환경 종료·정리(C Claude·Argon·6007, C worktree 2개와 폴더). D 경로가 유일한 작업 경로.
  - [x] D 경로에 Argon worker 새로 시작, 지침 숙지 확인(프로젝트 `CLAUDE.md`는 자동 주입되지 않아 Task마다 읽게 함).
  - [x] 인수인계 정리 커밋 `b0a9375`.
  - [x] Toast 추가 `c670096`, `feat/toast`·`test/node26-check` push.
- 진행 중인 것: 없음.

## 3. 다음에 할 일 (우선순위 순)
1. 시작할 때 2번의 프로세스·터미널·worker 상태를 다시 조회한다. 6008 Storybook을 계속 둘지 정한다.
2. Vercel 차단 사유와 도메인 연결 결과를 받는다. 그 전에는 Git 계정·커밋 작성자 변경, amend·rebase·force push, 빈 커밋, Vercel 설정 변경·재배포, PR·merge를 하지 않는다.
3. Vercel 정리 후 통합 방식을 정한다: `test/node26-check` PR(Node 26 CI 첫 실행) → main 기준으로 컴포넌트 브랜치 정리(rebase 여부 포함).
4. 다음 컴포넌트를 받는다(Figma 노드 링크 포함). 그때까지는 `test/node26-check` 최신 커밋(또는 직전 컴포넌트 브랜치)에서 컴포넌트마다 `feat/<이름>` 브랜치를 만든다.
5. (후보, 이전부터) status bar, top app bar, Tab. Figma 아이콘 에셋 수령 여부. Accordion 화살표 색 디자이너 확인. TextFieldSelect '직접입력'·Select 다중 선택. `apps/web` 페이지에서 컴포넌트 사용.
6. 기록만 남은 과거 C Argon worker 3개 처리(`worker-abandon`은 기록 정리가 아니라 fence라 쓰지 않았다).

## 4. 결정 사항과 이유
| 결정 | 이유 | 버린 대안 |
|---|---|---|
| Vercel 정리 전까지 컴포넌트마다 브랜치(`feat/<이름>`)를 `test/node26-check` 기준으로 만든다 | main 통합 보류 중이라 main 기준으로 만들 수 없음. 컴포넌트 단위로 분리 | main에 바로 커밋(이전 방식), 한 브랜치에 여러 컴포넌트 |
| 인수인계 문서 커밋과 컴포넌트 커밋을 분리 | 사용자 지정 | 같은 커밋 |
| Toast API는 쓰는 쪽이 목록을 관리: `ToastViewport`(position top·bottom, 기본 bottom) + `Toast`(open, onClose, duration 3000, type, icon) | 다른 컴포넌트와 같은 제어 방식, 디자인 시스템은 표시만 담당. Figma 샘플의 쌓기(12px)는 viewport가 처리 | 전역 `toast()` + `Toaster`(범위 큼, 필요하면 나중에 위에 얹음) |
| `ToastViewport`는 Popover API top layer, 토스트가 열릴 때 hide/show로 다시 맨 위로 | 열린 Modal·BottomSheet(showModal) 위에 보이게 | body 포털, z-index |
| 토큰 `--shadow-toast`(0 0 2px shadow2, 0 8px 16px shadow3), `--color-surface-inverse`(gray-90) 추가 | Figma shadow3·color/surface/inverse. 첫 그림자 blur는 변수 값 2px(`--shadow-modal`과 같은 기준) | design_context 코드의 1px |
| dark의 Figma `backdrop-blur 2px` 생략, 최대 너비는 좌우 20px 여백 안, 0.2초 전환 | 배경이 불투명해 효과 없음. 최대 너비·모션은 Figma 정의 없음 | Figma 코드 그대로 |
| Argon 검수 Task에 항상: 프로젝트 `CLAUDE.md`·최신 인수인계 먼저 읽기, 대상·범위·기준, 파일·Git 변경 금지, 미확인 보고, 역할 구분 | Argon(Gemini)은 `~/.gemini/GEMINI.md`만 자동 주입. 저장소에 `GEMINI.md`·`AGENTS.md`는 추가하지 않기로 함 | 지침 파일 추가 |
| 이전 결정(Select Popover, Node 26, `--cache=local:w`, 검토·Figma 에이전트 등) | 유지 | `archive/2026-11-13-02.md` 4번 |

## 5. 막힌 점 / 미해결 이슈
- 문제: Vercel 배포 차단.
  - `pds`, `pds-docs`, `pds-bxmx` 모두 "Deployment was blocked"(`main`에서도 같음). `pds-docs`는 "GitHub couldn't verify an account for the commit."
  - 추측되는 원인: 커밋 작성자 계정 연결 문제(미확인).
  - 필요한 것: 사용자가 Vercel에서 차단 사유와 도메인 연결 확인. `pds`·`pds-bxmx` 용도, `apps/web`용 프로젝트 존재 여부도 미확인.
  - 확인된 것(사용자): Storybook 프로젝트는 Root `apps/docs`, Build `pnpm build`, Output `storybook-static`, Node 26.x, 루트 밖 소스 포함, 도메인 `pds-docs-beta.vercel.app`.
- 문제: Node 26 CI와 Vercel 실제 빌드 미검증(로컬만 통과).
- 문제: Toast 미확인 항목.
  - 나타나고 사라지는 0.2초 전환의 실제 화면(ego lite에서 CSS 전환이 진행되지 않고 스크린샷이 시간 초과).
  - 모달이 열려 있으면 모달 밖이 inert라 화면에는 토스트가 위에 보여도 스크린리더가 읽지 않을 수 있음(실제 스크린리더 미확인).
  - Popover 미지원 브라우저는 fixed로만 떠서 모달 아래에 깔림.
- 문제: Argon 실행 제약. `orca orchestration send`·네트워크 접근은 sandbox 밖 승인(`BypassSandbox`)이 필요하고 이 승인 대기는 Orca escalation으로 오지 않는다. sandbox 안에서는 6008 접속이 막혀 브라우저 검수를 못 했다.
- 문제(이전부터): ego lite에서 휠 입력·CSS 전환 미진행(Select 휠, Accordion 애니메이션 화면 미확인). Safari·Firefox·실기기 미확인. Figma 아이콘 SVG path를 받지 못함(만료형 에셋 URL만 옴). Figma 제목 크기 이름이 theme.css와 한 단계 어긋남(Figma heading/small 18 = `text-heading-xsmall`).

## 6. 주의사항
- 건드리면 안 되는 파일·설정:
  - `packages/ui/package.json`의 `exports`와 `tsup.config.ts`의 entry: 새 컴포넌트는 둘 다에 추가한다.
  - 공용 조각(`overlay.tsx`, `sheet-layout.tsx`, `select-popup.tsx`, `field-input.tsx`, `field-message.tsx`, `date-utils.ts`, `icon-paths.ts`, `email-autocomplete.tsx`, `story-parts.tsx`)과 다른 컴포넌트가 쓰는 컴포넌트(Badge는 List·Avatar, ButtonIcon은 TagList, Card는 List·DataCell 샘플)를 고치면 관련 스토리를 모두 확인한다.
  - `.claude/launch.json`의 `--no-open`.
  - 사용자 소유: 6006 포트, 사용자 터미널(`term_7bc32666`), ego lite 사용자 TaskSpace(id 0).
  - 보존 중: Claude `term_647db0a9`, Argon `term_8078a65e`, 로컬 브랜치 `test/orca-pds`. 종료·삭제는 별도 승인.
- 알려진 함정:
  - 훅을 쓰는 공개 컴포넌트는 맨 위에 `"use client";`.
  - `tailwind-merge`가 없어 같은 속성 클래스를 겹쳐 쓰지 않는다(`p-0 px-5` 같은 조합도 금지).
  - dts 빌드 lib가 낮아 `Array.prototype.includes`를 쓰면 `pnpm build`가 실패한다(`some` 사용). 빌드까지 돌린다.
  - turbo 검증은 `--cache=local:w`(또는 `--force`).
  - Storybook 확인은 6006(사용자)이 아닌 포트로 띄운다. 강제 종료 뒤 `apps/docs/node_modules/.cache/storybook/.../dev-server/` 캐시 파일이 깨지면 그 파일만 지운다.
  - ego lite: 숫자 측정 우선, 스크린샷은 시간 초과될 수 있음. `text=... >> nth=` 선택자 대기는 실패했으니 CSS 선택자를 쓴다. top layer 안 요소는 `elementFromPoint`가 모달에 막힐 수 있어 CDP `DOM.getTopLayerElements`로 순서를 본다.
  - 긴 경로(`node_modules`)가 있는 폴더는 `git worktree remove`가 `Filename too long`으로 중간 실패할 수 있다.
  - 로컬은 Windows(`core.autocrlf=true`), CI는 Linux. 파일명 대소문자를 맞춘다.
  - agy 기본 Agent Mode는 Auto라 파일 수정을 막지 않는다. Argon 검수의 읽기 전용은 spec 지시와 전후 해시 비교로만 보장된다.
- 영구 규칙과 일회성 승인:
  - 영구(저장소): `CLAUDE.md`, `.claude/skills/pre-commit-simplify/SKILL.md`, `.claude/agents/figma-inspector.md`.
  - 세션 합의(새 세션에서 다시 확인): 커밋·push·merge·PR·Vercel·설정 변경은 매번 별도 승인. 지정한 커밋 메시지에 본문·trailer를 덧붙이지 않음. 검수 중에는 Claude가 코드·브라우저·서버를 바꾸지 않음.
  - 소진된 일회성 승인: C 환경 종료·정리, Argon worker 시작, `b0a9375`·`c670096` 커밋, `feat/toast`·`test/node26-check` push, 이 문서 작성.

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
# Argon 검수 보내기(spec은 4번 결정 항목을 포함)
orca orchestration send --to dispatch:<최근 dispatch id> --subject "<제목>" --body "<spec>"
```

## 8. 관련 파일
- `CLAUDE.md` — 프로젝트 규칙
- `packages/ui/src/toast.tsx`, `toast.stories.tsx` — 이번 추가(스토리 Types, Bottom, Top, OverModal)
- `packages/ui/src/*.tsx` — 컴포넌트, `*.stories.tsx` — 스토리, `*-samples.stories.tsx` — Figma 샘플 화면
- `packages/ui/src/select-popup.tsx` — Select 계열 top layer 처리(`useTopLayerList`)
- `packages/tokens/theme.css` — 디자인 토큰(`--shadow-toast`, `--color-surface-inverse` 추가)
- `.nvmrc`, `.gitattributes`, `.github/workflows/ci.yml` — Node 기준과 CI(lint, build)
- `.claude/skills/pre-commit-simplify/SKILL.md` — 커밋 전 검토(Opus 1개), `.claude/agents/figma-inspector.md` — Figma 확인(Sonnet)
- `docs/handoff/archive/2026-11-13-02.md` — 직전 인수인계(C 환경 정리 직후), `archive/2026-11-13-01.md`, `archive/2026-11-12-03.md`
- 관련 링크: Figma `PDS_v2`(파일 주소는 별도 관리, Toast `11389:81764`, Card `11431:48821`, Accordion `11389:85318`). GitHub `origin`(Private). Vercel 프로젝트·도메인은 5번.

## 9. 새 세션 시작 지시문
> docs/handoff/CURRENT.md를 읽고 현재 브랜치·완료·미확인·보류 사항을 짧게 요약해 확인받아. 프로세스·터미널·Argon 상태는 다시 조회하고, 다음 컴포넌트와 Figma 링크를 받으면 디자인·기존 구현 확인 후 범위와 브랜치 이름을 제안해. PR·merge·Vercel 작업은 별도 승인 없이 하지 마.
