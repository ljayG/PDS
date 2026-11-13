# 인수인계 — 2026-11-13-01

> 새 세션은 이 문서만 읽고 바로 이어서 작업할 수 있어야 합니다.
> 접속 정보·토큰·고객사 내부 정보는 적지 않습니다. (위치만 표기: "별도 관리")

## 1. 한 줄 요약
Select 계열 드롭다운이 `overflow` 부모 안에서 잘리던 문제를 Popover API로 고쳤고(Argon 검수 승인), Node 기준을 `.nvmrc`(26 LTS)로 바꿨다. 두 작업 모두 작업 브랜치에 커밋했고 `main`에는 아직 반영하지 않았다. 원격 Vercel 배포는 차단 상태라 사용자 확인을 기다린다.

## 2. 현재 상태
마지막 확인: 2026-11-13 16:35

- 브랜치(이전처럼 `main`에 바로 커밋하지 않고 작업 브랜치를 쓴다):
  | 브랜치 | worktree | HEAD | 원격 |
  |---|---|---|---|
  | `main` | `D:/workspace/playground/PDS` | `f1961ad` (인수인계 2026-11-12-03) | `origin/main`과 같음. 이번 작업 미반영 |
  | `test/orca-pds` | `C:/Users/PC-2282/orca/workspaces/PDS/orc-PDS` | `60cbcb4` (Select overflow 수정) | 로컬에만 있음 |
  | `test/node26-check` | `C:/Users/PC-2282/orca/workspaces/PDS/node26` | `6667ebd` + 이 문서 커밋(예정) | `origin/test/node26-check`에 `6667ebd`까지 push. PR·merge 안 함 |
- `test/node26-check`는 `60cbcb4`(Select) 위에 쌓았으므로 Select 변경을 포함한다. 커밋 순서: `60cbcb4` → `6c3b064`(.nvmrc 26, CI가 버전 파일을 읽게 함) → `1f34f35`(.gitattributes로 .nvmrc LF 고정) → `6667ebd`(CLAUDE.md의 Vercel 문장 정정).
- 빌드/검증:
  - Select(`60cbcb4`): Node 20에서 UI tsc·`pnpm lint`·`turbo run build --filter=web --force` 통과. ego lite(Chromium)로 재현·회귀 확인. Argon 최종 검수 approved.
  - Node 26.13.1 로컬 검증(`node26` worktree): `pnpm install --frozen-lockfile`, UI tsc, lint(캐시 없이), web 빌드(캐시 없이), Storybook 정적 빌드, Storybook dev(6008) + ego lite 전체 스토리 202개 렌더 확인과 Select 실조작 모두 통과. 설정 변경 뒤 같은 항목을 다시 돌려 통과.
  - **원격 검증은 아직 없다.** GitHub Actions CI는 `pull_request`와 `main` push에서만 돌아 이번 브랜치 push로는 실행되지 않았다(Node 26 CI 미검증). Vercel Preview는 3개 프로젝트 모두 배포가 차단됐다(5번).
  - 자동 테스트는 없고 lint·빌드·타입체크·Storybook 확인으로 검증한다.
- 완료한 것(이전 인수인계 이후):
  - [x] Select overflow 잘림 해결: Select, TextFieldSelect, Calendar 년·월 목록을 `popover="manual"` + fixed 좌표로 top layer에 연다(`select-popup.tsx`의 `useTopLayerList`). 재현 스토리 `Samples/SelectOverflow`(`select-overflow.stories.tsx`) 추가.
  - [x] Node 26 LTS 전환(로컬): `.nvmrc`(`26`), CI `node-version-file: .nvmrc`, `.gitattributes`(`.nvmrc text eol=lf`), CLAUDE.md 환경 절 갱신. `engines`·`@types/node`·lockfile은 바꾸지 않음.
  - [x] Orca + Antigravity Argon 검수 흐름 시험: Ping, 실제 검수 2회(approved), ego lite 연결 시험 성공.
  - (이전 완료: Card, Accordion, 커밋 전 검토 스킬 Opus 1개 등은 `archive/2026-11-12-03.md` 참고)
- 진행 중인 것:
  - [ ] 원격 반영 보류: Vercel 차단 사유 확인 → `test/node26-check` PR·merge 여부 결정(사용자 승인 대기)
  - [ ] 작업용 worktree D 드라이브 이전: **계획 중이며 아직 실행하지 않음**(5번 "D 드라이브 이전" 참고)

## 3. 다음에 할 일 (우선순위 순)
1. 사용자가 Vercel에서 확인한 차단 사유와 도메인 연결 결과를 받는다. 받기 전에는 Git 계정·커밋 작성자 변경, amend·rebase·force push, 빈 커밋, Vercel 설정 변경·재배포를 하지 않는다.
2. 브랜치 통합 방식을 정해 받는다. `test/node26-check`가 Select 커밋을 포함하므로, 이 브랜치로 PR을 만들면 Node 26 CI가 처음 돈다. `test/orca-pds`는 그 하위 집합이라 따로 merge할 필요가 없을 수 있다(정리 여부는 사용자 결정).
3. D 드라이브 이전: 먼저 사용자가 Orca UI에서 D 드라이브 worktree를 열고 세션을 연결할 수 있는지, 기존 항목을 안전하게 처리할 수 있는지 확인한다(5번). 결과를 보고 이전 방식을 정한다.
4. Argon 전용 터미널을 계속 쓸지 정한다. 마지막 확인에서 liveness가 `unverifiable`이라 그대로 재사용하면 안 된다(5번).
5. 다음 컴포넌트를 정해 받는다(Figma 노드 링크 포함). 작업 브랜치는 통합 방식이 정해진 뒤 그 기준에서 새로 만든다. 절차: Figma·범위 확인과 모호한 점 질문 → 구현 → `pre-commit-simplify` → 검증 → Argon 검수(최초 1회 + 재검수 최대 2회) → 커밋 승인.
6. (후보, 이전부터) status bar, top app bar, Tab. Figma 아이콘 에셋 수령 여부. Accordion 화살표 색 디자이너 확인. TextFieldSelect '직접입력'·Select 다중 선택. `apps/web` 페이지에서 컴포넌트 사용.

## 4. 결정 사항과 이유
| 결정 | 이유 | 버린 대안 |
|---|---|---|
| Select 계열 목록은 Popover API(`popover="manual"`) + fixed 좌표 | Modal·BottomSheet가 `showModal()`로 top layer에 있어 `body` 포털로는 안 보임. 부모 overflow와 무관하게 표시 | body 포털, dialog 안 포털 |
| 기준 박스를 명시(`anchorRef`): Select 필드 박스, TextFieldSelect 필드 박스 전체, Calendar 헤더 | Calendar wrapper가 `display: contents`라 크기가 0, 목록 폭을 디자인과 맞추기 위해 | 트리거 기준 |
| Popover 경로는 2px 겹침 없이 연다(Figma와 다름, 주석에 기록) | 사용자 승인. top layer라 트리거 테두리 위 겹침 처리 불가 | Figma 그대로 2px 겹침 |
| 바깥 스크롤·창 크기 변경 시 닫고 목록 안 스크롤은 유지 | fixed 좌표가 어긋나지 않게 | 스크롤 따라 위치 갱신 |
| `listBase`·`useListPlacement`·absolute는 유지 | SearchBar·이메일 자동완성이 같이 쓰고, Popover 미지원 브라우저 폴백 | 전역 변경 |
| Node 기준은 `.nvmrc`(`26`), CI는 `node-version-file` | Node 20은 2026-04-30 EOL, 26은 Active LTS(2029-04까지), Vercel도 26.x 지원 | Node 24, `engines` 추가 |
| `engines`·`@types/node`는 이번에 바꾸지 않음 | 없어도 26에서 모두 통과. lockfile 변경을 피함 | `>=26`, `@types/node` 상향 |
| `.nvmrc`만 LF 고정(`.gitattributes`), 별도 커밋 | `core.autocrlf=true`라 Windows checkout에서 CRLF가 됨. setup-node·fnm은 CRLF도 읽지만 도구 호환성 | amend, 전체 renormalize |
| 이전 결정(Card, Accordion, 검토 에이전트 등) | `archive/2026-11-12-03.md` 4번 참고 | |

## 5. 막힌 점 / 미해결 이슈
- 문제: Vercel 배포 차단. `6667ebd` push 뒤 `pds`, `pds-docs`, `pds-bxmx` 모두 "Deployment was blocked". 원격 `main`(`f1961ad`)에서도 같은 상태이고, `pds-docs`는 "GitHub couldn't verify an account for the commit."
  - 추측되는 원인: 커밋 작성자 이메일이 GitHub·Vercel 계정과 연결되지 않음(미확인).
  - 필요한 것: 사용자가 Vercel에서 차단 사유 확인. 그 전에는 계정·커밋·Vercel을 건드리지 않는다.
- 문제: Vercel 프로젝트별 용도가 다 확인되지 않음.
  - 확인됨(사용자): Storybook 프로젝트는 Root Directory `apps/docs`, Build `pnpm build`, Output `storybook-static`, Node 26.x, 루트 밖 소스 포함 켜짐. 도메인 `pds-docs-beta.vercel.app`(프로젝트 이름이 아니라 도메인이다. `pds-docs`에 연결된 도메인일 수 있음).
  - 미확인: `pds`, `pds-bxmx`의 용도. `apps/web`용 프로젝트가 있는지. `pds-bxmx`는 삭제가 확인되지 않았다(완료로 보지 않는다).
- 문제: Node 26 CI와 Vercel 실제 빌드는 미검증(로컬만 통과).
- 문제: Argon 전용 터미널 상태.
  - 과거: Select 최종 검수 approved(snapshot `97df693…`, 이전 승인 `f2fe3e4d…`), keep-open으로 유지.
  - 현재(마지막 확인): `term_4b1d6956`(탭 "Argon 검수 전용"), Dispatch `ctx_3a1083652f18` settled, `retained`, **liveness `unverifiable`**. 복구하지 않았다. 터미널 handle은 Orca 세션 기준이라 새 세션에서 그대로 쓸 수 있는지 확인이 필요하다.
  - Argon의 `orca orchestration send`·`ego-browser`는 sandbox에서 막혀(`runtime_access_denied`, `Failed to connect to ego_cli bootstrap`) `BypassSandbox` 승인이 매번 필요하고, 이 승인 대기는 Orca escalation으로 오지 않는다(사용자가 탭을 봐야 함).
- 문제: Select 미확인 범위. Popover 미지원 브라우저는 여전히 잘림(지원 브라우저 정책 미정). 실제 창 크기 변경, Safari·Firefox·실기기 미확인. 마지막 ego lite 확인에서 `mouse.wheel`이 이벤트를 만들지 않아 휠 스크롤 동작은 미확인(6007·6008 모두 같아 도구 쪽 문제로 판단, 이전 Node 20 확인에서는 정상).
- 문제: D 드라이브 이전(계획 중, 아직 실행하지 않음).
  - 목표 구조: 원본 `D:/workspace/playground/PDS` 유지, `D:/workspace/playground/PDS-worktrees/orc-PDS`, `D:/workspace/playground/PDS-worktrees/node26`. 최종적으로 C 드라이브의 `orc-PDS`·`node26` worktree는 제거한다. 단 D 드라이브에서 코드·실행 환경·Orca 세션·Argon 연결이 정상임을 확인한 뒤 마지막 단계에서 제거한다. Orca 프로그램·사용자 설정·다른 프로젝트 폴더는 대상이 아니다.
  - 조회 결과: lock·submodule 없음. Orca CLI(1.4.258)에는 worktree 경로 변경이나 생성 위치 옵션이 없고 worktree ID에 경로가 들어간다(`<repoId>::<경로>`). `orc-PDS`는 Orca 관리 worktree, `node26`은 git으로 만든 외부 worktree. `orca worktree rm`은 git worktree도 지우므로 정리에 쓰지 않는다. CLI에 없다고 해서 Orca 전체에서 불가능하다고 확정하지 않았다(UI 확인 필요).
  - pnpm `node_modules`는 절대 경로 junction과 `.bin` 실행 파일 안의 절대 경로를 쓰므로 위치가 바뀌면 다시 설치해야 한다. pnpm store는 C 드라이브에 있다.
  - 이전 전 고려: 이 Claude 세션·Argon 터미널·6007 서버가 `orc-PDS`를 쓰고 있다. 코드 폴더 이전과 Argon worker 재연결은 따로 승인받는다. Argon의 `unverifiable` 상태는 이전으로 해결되지 않는다.
  - 방식 후보: 기존 worktree를 먼저 지우는 방식은 보류(`git worktree remove --force`는 승인 안 됨). 기존 환경을 그대로 두고 D 드라이브에 detached HEAD 시험용 worktree(`git worktree add --detach <D 경로> <커밋>`)를 만들어 설치·빌드·Orca 연결을 확인하는 방법이 있다. `git worktree move`가 드라이브를 넘어 동작하는지는 미확인.
  - 이전 후 확인: `rev-parse --show-toplevel`·`--git-common-dir`(= `D:/workspace/playground/PDS/.git`), 브랜치·HEAD·status, `worktree list`, `pnpm install --frozen-lockfile`(lockfile 불변), tsc·lint·build(`--force`), Storybook과 ego lite 일부 확인. 실패하면 원래 C 드라이브 worktree가 남아 있으므로 그대로 쓰고, 경로 기록이 어긋나면 `git worktree repair`.
- 문제(이전부터): Figma 아이콘 SVG path를 받지 못함. Figma 제목 크기 이름이 theme.css와 한 단계 어긋남. CLAUDE.md 3·9줄의 Vercel 표현은 손대지 않음(apps/web 프로젝트 여부 미확인).

## 6. 주의사항
- 건드리면 안 되는 파일·설정:
  - `packages/ui/package.json`의 `exports`와 `tsup.config.ts`의 entry: 새 컴포넌트는 둘 다에 추가한다.
  - 공용 조각(`overlay.tsx`, `sheet-layout.tsx`, `select-popup.tsx`, `field-input.tsx`, `field-message.tsx`, `date-utils.ts`, `icon-paths.ts`, `email-autocomplete.tsx`, `story-parts.tsx`)과 다른 컴포넌트가 쓰는 컴포넌트를 고치면 관련 스토리를 모두 확인한다. `select-popup.tsx`의 `listBase`·`listPlacement`는 SearchBar·이메일 자동완성도 쓴다.
  - `.claude/launch.json`의 `--no-open`.
  - 사용자 소유 프로세스·탭(6006, 사용자 Antigravity 탭 등)과 ego lite 사용자 TaskSpace(id 0).
- 알려진 함정:
  - 훅을 쓰는 공개 컴포넌트는 맨 위에 `"use client";`.
  - `tailwind-merge`가 없어 같은 속성 클래스를 겹쳐 쓰지 않는다.
  - dts 빌드 lib가 낮아 `Array.prototype.includes`를 쓰면 빌드 실패(`some` 사용). 빌드까지 돌린다.
  - turbo 캐시는 worktree끼리 공유되므로 검증은 `--force`로 돌린다.
  - Storybook 확인은 6007 포트로 따로 띄운다(6006은 사용자). 마지막 확인 시 6007은 `orc-PDS` worktree에서 Node 20으로 실행 중이었다(이 세션이 띄운 것이라 세션 종료 후 남아 있는지는 보장 없음). 6008은 종료함.
  - ego lite 선택자는 top layer(popover) 안 option을 찾지 못한다. 좌표 클릭을 쓰고, 측정과 실제 입력을 구분해 기록한다.
  - 로컬은 Windows(`core.autocrlf=true`), CI는 Linux. 파일명 대소문자를 맞춘다.
  - agy 1.5.7 기본 Agent Mode는 Auto라 workspace 파일 수정을 승인 없이 허용한다. Argon 검수의 읽기 전용은 spec 지시와 전후 해시 비교로만 보장된다.
- 영구 규칙과 일회성 승인 구분:
  - 영구(저장소): `CLAUDE.md`, `.claude/skills/pre-commit-simplify`, `.claude/agents/figma-inspector.md`. 이번에 바뀐 것은 CLAUDE.md의 Node 기준·Vercel 문장뿐.
  - 이번 세션 합의(영구 규칙 아님, 새 세션에서 다시 확인): 커밋·push·merge·PR·Vercel 작업은 매번 별도 승인. 지정한 커밋 메시지에 본문·trailer를 임의로 덧붙이지 않음. Argon worker spec에는 한국어 규칙·ego lite 규칙·검수 전용 규칙을 넣고, 같은 브라우저를 동시에 조작하지 않으며, 검수 중에는 Claude가 코드·브라우저·서버를 바꾸지 않음. Argon 터미널은 `--terminal`로 재사용하고 완료 후 keep-open.
  - 일회성 승인(이미 소진): Select 커밋, Node 26 1·2단계, `.gitattributes` 커밋, CLAUDE.md 정정 커밋, `test/node26-check` push.

## 7. 실행 방법
```bash
# Node: .nvmrc(26). 이 PC는 fnm default v26.13.0, v26.13.1·v20.20.2도 설치됨(default·alias·PATH는 바꾸지 않았음)
# 명령마다 버전을 지정해 실행했다(Windows에서는 npx.cmd):
fnm exec --using=26.13.1 -- npx.cmd --yes pnpm@9.9.0 install --frozen-lockfile
# 실행
pnpm --filter docs exec storybook dev -p 6007 --no-open --ci   # Storybook(6006은 사용자 사용)
# 검증 (자동 테스트 없음)
(cd packages/ui && npx tsc --noEmit)
pnpm turbo run lint --force
pnpm turbo run build --filter=web --force    # ui dts 빌드까지
pnpm turbo run build --filter=docs --force   # Storybook 정적 빌드(storybook-static)
```

## 8. 관련 파일
- `CLAUDE.md` — 프로젝트 규칙(Node 기준, Storybook Vercel 프로젝트 설명 포함)
- `packages/ui/src/select-popup.tsx` — `useTopLayerList`(Popover 경로), `listBase`·`useListPlacement`(absolute 경로)
- `packages/ui/src/select.tsx`, `text-field-select.tsx`, `calendar.tsx` — 기준 박스(`anchorRef`) 연결
- `packages/ui/src/select-overflow.stories.tsx` — 재현 스토리 `Samples/SelectOverflow`
- `.nvmrc`, `.gitattributes`, `.github/workflows/ci.yml` — Node 기준과 CI
- `.claude/skills/pre-commit-simplify/SKILL.md` — 커밋 전 검토(Opus 1개)
- `docs/handoff/archive/2026-11-12-03.md` — 직전 인수인계(Card, Accordion 등)
- 관련 링크: Figma `PDS_v2`(파일 주소는 별도 관리). GitHub `origin`(Private). Vercel 프로젝트·도메인은 5번 참고.

## 9. 새 세션 시작 지시문
> docs/handoff/CURRENT.md를 읽고 현재 브랜치·완료·미확인·보류 사항을 짧게 요약해. 다음 컴포넌트 후보와 작업 브랜치 계획을 제시하고 승인을 기다려. PR·merge·Vercel 작업은 별도 승인 없이 하지 마.
