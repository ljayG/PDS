# 인수인계 — 2026-11-11-01

## 1. 한 줄 요약
`@acme/ui`에 Figma `PDS_v2` 기반 컴포넌트 18종을 구현했고, 오버레이 계획(Modal → Select → Calendar)과 SearchBar까지 끝났다. 다음 작업은 아직 정하지 않았다.

## 2. 현재 상태
- 브랜치 `main`(`origin/main`과 같음) / 마지막 기능 커밋 `457962a feat(ui): SearchBar 구현` / 2026-11-11 로컬 `pnpm lint`, `pnpm build` 통과. 자동 테스트는 없다(검증은 lint, 빌드, 타입체크, Storybook 화면 확인).
- 완료한 것
  - 토큰: `@acme/tokens`(`theme.css`, `fonts.css`), Storybook과 `apps/web`에 연결
  - 버튼: Button, ButtonText, ButtonIcon, ButtonFloating, ButtonLink, ButtonGroup
  - 선택: Checkbox, Radio, Toggle
  - 입력: TextField, Textarea, TextFieldSelect, SearchBar
  - 오버레이: Modal(message/contents/full), BottomSheet, Select, Calendar, DatePicker
  - 인수인계 체계: `docs/handoff/`(이 문서와 `TEMPLATE.md`), `CLAUDE.md` "인수인계 규칙"
- 진행 중인 것: 없음

## 3. 다음에 할 일 (우선순위 순)
1. 다음 구현 대상을 사용자에게 정해 받는다. 새 컴포넌트라면 Figma 노드 링크도 받는다.
2. (후보) Figma 타이포 변수의 모바일/데스크톱 모드 차이 확인. 지금은 제목 크기를 Figma 이름이 아니라 값 기준 토큰으로 맞췄다.
3. (후보) 남겨 둔 1차 제외 항목: TextFieldSelect '직접입력', DatePicker 년·월 선택 UI(지금은 Select 드롭다운으로 임시), Select 다중 선택.
4. (후보) `apps/web` 페이지에서 컴포넌트 사용. 지금은 `page.tsx`가 Button만 import한다.

## 4. 결정 사항과 이유 (결정 | 이유 | 버린 대안)
| 결정 | 이유 | 버린 대안 |
| --- | --- | --- |
| BottomSheet는 범용 컨테이너(제목, 본문, 선택적 하단 버튼), md 이상에서 가운데 Modal로 전환 | Select, Calendar가 함께 쓰고, Figma에는 모바일 390 기준만 있음 | 컴포넌트마다 별도 시트 |
| Modal full은 `Modal type="full"` | 사용자 제안. BottomSheet와 같은 헤더(제목+닫기), radius 0 | 별도 FullModal 컴포넌트 |
| 딤 클릭으로 Modal, BottomSheet 모두 닫음 | 닫기 버튼, Esc, 하단 버튼도 있어 딤이 유일한 수단이 아님 | 닫힘 방지 옵션(필요해지면 추가) |
| 핸들/스와이프 닫기 제외 | Figma에 그려져 있지 않음 | - |
| Select: PC는 드롭다운, 모바일은 BottomSheet(누르면 바로 적용), `mobileType="dropdown"` 예외 | 사용자 요구 | 바텀시트에 적용 버튼 |
| DatePicker: 필드를 누르면 BottomSheet, 취소/적용, 적용 시에만 값 반영. 값은 `"YYYY-MM-DD"` 문자열 | 확인 전 값이 바뀌지 않게, 직렬화가 쉬움 | `Date` 객체 값 |
| TextFieldSelect `selectPosition="start" \| "end"` | Figma Align=right가 셀렉트가 앞이라 이름이 반대로 읽힘 | Figma 이름 그대로 |
| SearchBar: 돋보기 버튼과 Enter로 `onSearch`, `suggestions`는 목록 표시만(거르기는 쓰는 쪽) | 컴포넌트를 단순하게 유지 | 내부 필터링 |
| 포커스는 브라우저 기본 링 | Figma에 정의 없음 | 임의 `focus-visible` 스타일 |

## 5. 막힌 점 / 미해결 이슈 (문제, 시도한 것, 추측 원인, 필요한 것)
- Select 드롭다운이 `overflow`가 있는 부모(Modal 패널 등) 안에서 잘릴 수 있다. 시도: 문서화만 함. 원인: `absolute` 배치. 필요: 위치 계산을 직접 할지 Floating UI를 쓸지 결정.
- 제목 크기 토큰이 Figma 이름과 어긋난다(Figma heading/small 18 = 우리 `heading-xsmall`). 원인 추측: Figma 타이포 변수의 모드 차이. 필요: Figma에서 확인.

## 6. 주의사항 (건드리면 안 되는 것, 알려진 함정)
- 새 컴포넌트는 `packages/ui/package.json`의 `exports`에 넣어야 `@acme/ui/<name>`으로 쓸 수 있다.
- 훅을 쓰는 공개 컴포넌트는 맨 위에 `"use client";`. 빠지면 `apps/web` 빌드가 깨진다.
- `rounded-small`(8px)과 Tailwind `rounded-sm`(4px)은 다르다. 색, 글자 크기를 임의값으로 하드코딩하지 않는다.
- `className`은 레이아웃용이다(`tailwind-merge` 없음). 크기, 색은 props로 바꾼다.
- Storybook이 새 파일의 Tailwind 클래스를 못 잡으면 서버를 재시작한다.
- 공용 조각(`overlay.tsx`, `sheet-layout.tsx`, `select-popup.tsx`, `field-input.tsx`, `field-message.tsx`, `date-utils.ts`)은 여러 컴포넌트가 쓴다. 고치면 관련 스토리를 모두 확인한다.
- 작업 방식: Figma 확인은 `figma-inspector`(Sonnet) 에이전트, 코드 커밋 전에는 `pre-commit-simplify` 스킬, 화면 확인은 ego-browser.

## 7. 실행 방법 (설치 / 실행 / 테스트)
```bash
pnpm install
pnpm dev                    # web(3000) + docs(6006) + ui watch
pnpm --filter docs dev      # Storybook만
pnpm lint
pnpm build
```
- 타입체크는 각 패키지에서 `npx tsc --noEmit`.
- CI(`.github/workflows/ci.yml`)는 PR과 `main` 푸시에서 lint, build를 돈다.

## 8. 관련 파일 (경로 — 역할)
- `CLAUDE.md` — 프로젝트 규칙(구조, 명령어, Figma, Tailwind, 인수인계)
- `packages/ui/src/*.tsx` — 컴포넌트, `*.stories.tsx` — 스토리
- `packages/ui/package.json` — `exports` 진입점 목록
- `packages/tokens/theme.css` — 디자인 토큰(`@theme`), Figma 값과 클래스 대응표 주석
- `apps/docs/.storybook/` — Storybook 설정(`main.js`, `preview.css`)
- `apps/web/app/globals.css` — 앱 토큰 import와 `@source`
- `.claude/agents/figma-inspector.md` — Figma 확인 에이전트
- `.claude/skills/pre-commit-simplify/` — 커밋 전 검토 스킬
- Figma `PDS_v2` 노드: Modal `11389:83801`, BottomSheet `11389:84676`, Textarea `11359:89283`, TextFieldSelect `11429:41473`, Calendar `11364:36866`, SearchBar `11431:31705`

## 9. 새 세션 시작 지시문
> docs/handoff/CURRENT.md를 읽고 "3. 다음에 할 일" 1번부터 이어서 진행해줘. 시작 전에 이해한 현재 상태를 요약해 확인받아.
