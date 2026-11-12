# 인수인계 — 2026-11-12-01

> 새 세션은 이 문서만 읽고 바로 이어서 작업할 수 있어야 합니다.
> 접속 정보·토큰·고객사 내부 정보는 적지 않습니다. (위치만 표기: "별도 관리")

## 1. 한 줄 요약
Figma `PDS_v2` 기반으로 `@acme/ui` 컴포넌트 18종을 구현했고(오버레이 계획과 SearchBar까지 완료), Calendar·DatePicker를 ego lite에서 동작 테스트했다. 다음 구현 대상은 아직 정하지 않았다.

## 2. 현재 상태
- 브랜치: `main` (`origin/main`과 같음, 작업 브랜치 없이 `main`에 바로 커밋)
- 마지막 커밋: `bc38244` (Storybook 미리보기 실행 시 브라우저 자동 열기 끄기) — 이 문서 커밋 직전 기준
- 빌드/테스트: 통과. `bc38244` CI(lint, build) 성공. 자동 테스트는 없고, 검증은 lint·빌드·타입체크·Storybook 화면 확인으로 한다.
- 완료한 것:
  - [x] 토큰 패키지 `@acme/tokens`(`theme.css`, `fonts.css`), Storybook과 `apps/web`에 연결
  - [x] 버튼: Button, ButtonText, ButtonIcon, ButtonFloating, ButtonLink, ButtonGroup
  - [x] 선택: Checkbox, Radio, Toggle
  - [x] 입력: TextField, Textarea, TextFieldSelect, SearchBar
  - [x] 오버레이: Modal(message/contents/full), BottomSheet, Select, Calendar, DatePicker
  - [x] Calendar·DatePicker ego lite 테스트(데스크톱 폭): 날짜 선택, 달 이동, 년·월 셀렉트, 기간 선택, min/max, 공휴일·이벤트, 취소/적용, Esc, 적용 버튼 비활성, Disabled·ReadOnly 모두 기대대로 동작
  - [x] `.claude/launch.json` storybook 실행에 `--no-open` 추가(Chrome 자동 열림 방지)
  - [x] 인수인계 체계: `docs/handoff/TEMPLATE.md`, 이 문서, `CLAUDE.md` "인수인계 규칙"
- 진행 중인 것:
  - [ ] 없음

## 3. 다음에 할 일 (우선순위 순)
1. 다음 구현 대상을 사용자에게 정해 받는다. 새 컴포넌트라면 Figma 노드 링크도 받는다.
2. (후보) Calendar·DatePicker 남은 확인: 모바일 폭(BottomSheet로 열림)과 키보드 조작. 달력이 항상 6줄이라 12월은 마지막 줄이 전부 다음 달인데, 의도인지 Figma와 맞춰 본다.
3. (후보) Select 드롭다운이 `overflow` 부모 안에서 잘리는 문제 해결(5번 참고).
4. (후보) 1차 제외 기능: TextFieldSelect '직접입력', DatePicker 년·월 선택 UI(지금은 Select 드롭다운으로 임시), Select 다중 선택.
5. (후보) `apps/web` 페이지에서 컴포넌트 사용. 지금은 `page.tsx`가 Button만 import한다.

## 4. 결정 사항과 이유
| 결정 | 이유 | 버린 대안 |
|---|---|---|
| BottomSheet는 범용 컨테이너(제목, 본문, 선택적 하단 버튼), md 이상에서 가운데 Modal로 전환 | Select, Calendar가 함께 쓰고, Figma에는 모바일 390 기준만 있음 | 컴포넌트마다 별도 시트 |
| Modal full은 `Modal type="full"` | 사용자 제안. BottomSheet와 같은 헤더(제목+닫기), radius 0 | 별도 FullModal 컴포넌트 |
| 딤 클릭으로 Modal, BottomSheet 모두 닫음 | 닫기 버튼, Esc, 하단 버튼도 있어 딤이 유일한 수단이 아님 | 닫힘 방지 옵션(필요해지면 추가) |
| 핸들/스와이프 닫기 제외 | Figma에 그려져 있지 않음 | - |
| Select: PC는 드롭다운, 모바일은 BottomSheet(누르면 바로 적용), `mobileType="dropdown"` 예외 | 사용자 요구 | 바텀시트에 적용 버튼 |
| DatePicker: 필드를 누르면 시트, 취소/적용, 적용 시에만 값 반영. 값은 `"YYYY-MM-DD"` 문자열 | 확인 전 값이 바뀌지 않게, 직렬화가 쉬움 | `Date` 객체 값 |
| 기간 선택에서 기간이 정해진 뒤 다른 날을 누르면 그 날부터 새로 시작 | 단순한 규칙(테스트로 확인) | 가까운 끝을 옮기기 |
| TextFieldSelect `selectPosition="start" \| "end"` | Figma Align=right가 셀렉트가 앞이라 이름이 반대로 읽힘 | Figma 이름 그대로 |
| SearchBar: 돋보기 버튼과 Enter로 `onSearch`, `suggestions`는 표시만(거르기는 쓰는 쪽) | 컴포넌트를 단순하게 유지 | 내부 필터링 |
| 포커스는 브라우저 기본 링 | Figma에 정의 없음 | 임의 `focus-visible` 스타일 |
| `--no-open`은 `.claude/launch.json`에만 추가 | 사용자가 직접 `pnpm dev`할 때는 지금처럼 브라우저가 열리게 | `apps/docs/package.json` 스크립트 수정 |
| 화면 확인은 ego lite(ego-browser 스킬) | 사용자 지정 | 앱 내장 브라우저, Chrome |

## 5. 막힌 점 / 미해결 이슈
- 문제: Select 드롭다운이 `overflow`가 있는 부모(Modal 패널 등) 안에서 잘릴 수 있다.
  - 시도한 것: 문서화만 함.
  - 추측되는 원인: 드롭다운이 `absolute` 배치.
  - 필요한 것(사람 확인, 권한, 정보 등): 위치 계산을 직접 할지 Floating UI를 쓸지 사용자 결정.
- 문제: 제목 크기 토큰이 Figma 이름과 어긋난다(Figma heading/small 18 = 우리 `heading-xsmall`).
  - 시도한 것: 값 기준 토큰으로 맞춤.
  - 추측되는 원인: Figma 타이포 변수의 모바일/데스크톱 모드 차이.
  - 필요한 것(사람 확인, 권한, 정보 등): Figma 변수 모드 확인.

## 6. 주의사항
- 건드리면 안 되는 파일·설정:
  - `packages/ui/package.json`의 `exports`: 새 컴포넌트는 여기에 넣어야 `@acme/ui/<name>`으로 쓸 수 있다. 기존 항목을 지우지 않는다.
  - 공용 조각(`overlay.tsx`, `sheet-layout.tsx`, `select-popup.tsx`, `field-input.tsx`, `field-message.tsx`, `date-utils.ts`)은 여러 컴포넌트가 쓴다. 고치면 관련 스토리를 모두 확인한다.
  - `.claude/launch.json`의 `--no-open`: 빼면 Storybook을 띄울 때 Chrome이 열린다.
- 알려진 함정(실행 순서, 환경 차이 등):
  - 훅을 쓰는 공개 컴포넌트는 맨 위에 `"use client";`. 빠지면 `apps/web` 빌드가 깨진다.
  - `rounded-small`(8px)과 Tailwind `rounded-sm`(4px)은 다르다. 색·글자 크기를 임의값으로 하드코딩하지 않는다. `className`은 레이아웃용(`tailwind-merge` 없음).
  - Storybook이 새 파일의 Tailwind 클래스를 못 잡으면 서버를 재시작한다.
  - Storybook은 뜨기까지 10~15초 걸린다. ego에서 바로 열면 `ERR_CONNECTION_REFUSED`가 나므로 응답을 기다린 뒤 연다.
  - ego 테스트 화면을 사용자에게 보여 주려면 `page.cdp("Page.bringToFront")`를 쓰고 `finish({ keep: ["p1"] })`로 탭을 남긴다.
  - 로컬은 Windows, CI는 Linux. 파일명 대소문자를 정확히 맞춘다.

## 7. 실행 방법
```bash
# 설치
pnpm install
# 실행
pnpm dev                    # web(3000) + docs(6006) + ui watch
pnpm --filter docs dev      # Storybook만
# 테스트 (자동 테스트 없음)
pnpm lint
pnpm build
npx tsc --noEmit            # 각 패키지에서 타입체크
```

## 8. 관련 파일
- `CLAUDE.md` — 프로젝트 규칙(구조, 명령어, Figma, Tailwind, 인수인계)
- `packages/ui/src/*.tsx` — 컴포넌트, `*.stories.tsx` — 스토리
- `packages/ui/package.json` — `exports` 진입점 목록
- `packages/tokens/theme.css` — 디자인 토큰(`@theme`), Figma 값과 클래스 대응표 주석
- `apps/docs/.storybook/` — Storybook 설정(`main.js`, `preview.css`)
- `apps/web/app/globals.css` — 앱 토큰 import와 `@source`
- `.claude/launch.json` — Storybook 미리보기 실행 설정
- `.claude/agents/figma-inspector.md` — Figma 확인 에이전트(Sonnet)
- `.claude/skills/pre-commit-simplify/` — 코드 커밋 전 검토 스킬
- `.github/workflows/ci.yml` — CI(lint, build)
- 관련 링크(이슈, 디자인, 문서): Figma `PDS_v2`(파일 주소는 별도 관리). 노드: Modal `11389:83801`, BottomSheet `11389:84676`, Textarea `11359:89283`, TextFieldSelect `11429:41473`, Calendar `11364:36866`, SearchBar `11431:31705`

## 9. 새 세션 시작 지시문
> docs/handoff/CURRENT.md를 읽고, "3. 다음에 할 일"의 1번부터 이어서 진행해줘. 시작 전에 이해한 현재 상태를 짧게 요약해서 확인받아.
