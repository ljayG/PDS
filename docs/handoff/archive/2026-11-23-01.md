# 인수인계 — 2026-11-23-01

> 새 세션은 이 문서만 읽고 바로 이어서 작업할 수 있어야 합니다.
> 접속 정보·토큰·고객사 내부 정보는 적지 않습니다. (위치만 표기: "별도 관리")

## 1. 한 줄 요약
외부 점검(Antigravity) 피드백을 코드에서 하나씩 검증했다. 맞는 항목은 네 묶음으로 나눠 main에 반영했다(PR #35~#38). 지금 브랜치는 `main` 하나뿐이다.

## 2. 현재 상태
- 작업 폴더: `D:/workspace/playground/PDS`. Claude 앱 메인 세션에서 작업한다.
- 브랜치: `main` 하나다. 원격과 로컬이 같다. 작업 브랜치는 모두 merge한 뒤 삭제했다.
- 마지막 커밋: `6890943` (Merge PR #38 chore/audit-decisions). 이 문서 갱신은 아직 커밋하지 않았다.
- 빌드/테스트
  - PR #35~#38 CI 성공(lint, build, Vercel 3개)
  - 로컬에서 lint 통과
  - 타입체크 통과: ui, icons, docs
  - `pnpm turbo run build --filter=web` 통과
- 완료한 것(2026-11-20-02 이후)
  - [x] 외부 점검 검증
    - 항목마다 실제 코드에서 확인했다.
    - 틀렸거나 해로운 주장은 반영하지 않았다.
      - 1-4: StrictMode
      - 1-8: snackbar 터치
      - 1-11: `RefObject<T|null>`. React 18 타입에서 `ref=`가 TS2322로 실패한다.
      - 1-12-b
      - button-tertiary 테두리
      - stopPropagation 제안. 효과가 없다.
    - Antigravity에 전달할 피드백 요약은 채팅으로만 정리했다(파일 없음).
  - [x] A. 런타임 버그(PR #35)
    - Pagination에 `"use client"`를 넣었다. Select 진입점을 import하기 때문이다. 이 규칙은 CLAUDE.md에 추가했다.
    - drag-scroll: 드래그 종료 처리, 버튼 판별, pointerleave 정리
    - Modal: `justify-center-safe`
    - Avatar: `Boolean(src)`
    - EmailAutocomplete: active 범위 보정
    - TextFieldMulti: 캐럿 복원을 useLayoutEffect로 옮기고, 입력이 포커스를 가진 동안에만 복원한다.
    - Popover·Tooltip: `defaultPrevented`를 존중한다.
    - TagList: unmount할 때 rAF를 취소하고 복원한다.
    - field-input: `useMergedRef`로 바깥 ref를 합친다.
  - [x] B. 접근성(PR #36)
    - `field-message.tsx`에 `joinIds`를 두어 aria-describedby를 합친다. 쓰는 곳: TextField, Textarea, SearchBar, TextFieldSelect
    - Tabs 스크롤 버튼: 누를 때 포커스를 빼앗지 않는다.
    - TopAppBar: 제목이 없으면 h1을 그리지 않는다.
    - SearchBar 제안 목록: `aria-label="검색어 제안"`
    - Calendar
      - 기간 선택의 라벨: 시작일, 종료일, 선택 기간
      - 달이 바뀌면 aria-live로 알린다.
    - overlay: `describedBy`. Modal은 message일 때만 본문을 연결한다.
    - Carousel
      - 바깥에서 키보드 포커스가 들어오면 자동 재생을 멈춘다.
      - 보이지 않는 슬라이드에 `inert`를 건다.
    - Select 시트: roving tabIndex
    - StepIndicator 현재 숫자: `text-inverse-static`. 다크에서 대비 때문이다.
  - [x] C. 빌드·CI(PR #37)
    - tsup: watch 모드에서는 clean하지 않는다.
    - CI
      - `permissions: contents: read`
      - icons 타입체크 단계
    - icons 패키지: tsconfig와 typecheck 스크립트
    - swiper peer를 optional로 바꿨다(`peerDependenciesMeta`).
    - docs
      - lint 대상: `.storybook`, `vite.config.ts`
      - tsconfig include: `.storybook/*.ts`
      - clean에 `storybook-static`
      - `@types/react@^18.3`, vite ^5.4.21
    - main.js에서 쓰지 않는 alias를 지웠다.
    - 버전: next ^15.5.7, tailwind ^4.1.0
    - changeset ignore: `docs`
  - [x] D. 결정 항목(PR #38, 사용자가 추천안 선택)
    - href를 받는 7개 컴포넌트에 TSDoc 안내를 달았다. 신뢰할 수 없는 주소는 쓰는 쪽에서 검증하라는 내용이다. React 18은 `javascript:` 주소를 그대로 렌더한다.
    - Calendar 키보드: 키보드 경로는 DatePicker 직접 입력이다(사용자 제안). Calendar는 Tab 이동을 유지한다. 이 내용을 문서로 남겼다.
    - Carousel inert
      - props가 바뀌어도 다시 맞춘다.
      - 포커스가 있는 슬라이드는 제외한다.
    - Snackbar
      - `role="status"`, `aria-live="polite"`
      - duration을 생략했고 액션이 있으면 저절로 닫지 않는다(WCAG 2.2.1).
      - 스토리 NoAutoClose를 AutoClose로 바꿨다.
    - IconData 타입: 크기를 하나 이상 넣어야 한다. 24를 필수로 하지 않은 이유는 chevronDown에 24가 없기 때문이다.
    - workspace 표기를 `workspace:*`로 통일했다.
- 진행 중인 것: 없음

## 3. 다음에 할 일 (우선순위 순)
1. 다음 컴포넌트나 개선 요청을 받는다(Figma 링크).
2. DatePicker 입력 안내를 정한다(PR #38에서 미룸).
   - 형식 힌트(예: YYYY.MM.DD)
   - 잘못 입력했을 때의 오류 문구
   - 문구는 사용자 확인이 필요하다.
3. Tooltip·Popover(`floating.ts`)가 스크롤할 때 흔들리는지 확인한다. Select처럼 fixed 좌표를 JS로 다시 계산하는 구조다. 흔들리면 PR #33 방식으로 바꾼다(문서 좌표, anchor positioning).
4. CI에 docs 타입체크를 넣을지 검토한다. 지금은 로컬에서만 통과를 확인했다.
5. 디자이너에게 전달할 것을 모아 전한다. 각 PR 본문에 있다.
   - 외부 점검에서 나온 것(PR #38 본문)
     - Snackbar
       - Figma는 alert인데 구현은 status다.
       - 액션이 있으면 저절로 닫지 않는다.
     - 토큰 대비
       - placeholder: 2.01, 2.12
       - 다크 link: 4.05
       - 다크 Avatar: 3.62
       - input·checkbox·toggle 테두리: 1.54~2.12
     - StepIndicator 현재 숫자가 Figma 토큰과 다르다.
   - 이전부터 있던 것
     - Alert: 가이드와 디자인이 어긋나고 `infromation` 오타가 있다.
     - Spinner: 모션 정의
     - Progress: 레이어 이름
     - Indicator
     - StepIndicator: simple 형, 굵기, 링크 피드백
     - Sticky: 배경, 간격
     - heading 토큰 이름
6. 이전 문서에 남은 것(`archive/2026-11-19-02.md`의 3번)
   - Figma dark 값
   - PR #19 보류 항목
   - 다크모드 Toggle
   - 두 색 아이콘
7. 전체 로드맵: React 컴포넌트·Storybook → Vue 컴포넌트와 Storybook(Nuxt) → Next·Nuxt 샘플 페이지

## 4. 결정 사항과 이유
| 결정 | 이유 | 버린 대안 |
|---|---|---|
| 외부 점검은 코드에서 검증한 항목만, 성격별 4묶음(A 런타임, B 접근성, C 빌드·CI, D 결정)으로 반영 | 틀린 주장이 섞여 있었다. 묶음별 PR로 리뷰 범위를 좁힌다 | 일괄 반영 |
| `RefObject<T>` 유지(`T \| null` 아님) | React 18 타입(docs)에서 `ref=`가 TS2322로 실패 | 점검 제안 |
| href는 막지 않고 TSDoc으로 안내 | 검증 위치는 데이터를 아는 쪽이다. React 19는 이미 막는다 | 컴포넌트에서 `javascript:` 필터 |
| Calendar 키보드는 DatePicker 직접 입력으로 해결 | 사용자 제안. 그리드 화살표 이동보다 입력이 간단하고 접근성 목적을 충족 | Calendar에 APG 그리드 키보드 |
| Snackbar는 status(polite). 액션이 있고 duration을 생략하면 저절로 닫지 않음 | 액션을 누를 시간을 보장(WCAG 2.2.1) | Figma alert, 항상 5초 |
| Carousel inert는 다른 슬라이드로 갈 키보드 수단(화살표·점)이 있을 때만 | 숫자형만 있으면 Tab으로 넘어가는 것이 유일한 길 | 항상 inert |
| IconData는 크기 하나 이상 필수 | 24가 없는 아이콘(chevronDown)이 있다 | 24 필수 |
| 이전 결정(Select 따라가기, sticky 등) | 유지 | `archive/2026-11-20-02.md` 4번 |

## 5. 막힌 점 / 미해결 이슈
- 문제: 일부 lint 규칙과 TS 대상이 충돌한다.
  - `prefer-named-capture-group`이 이름 붙은 그룹을 요구한다.
  - 그런데 docs tsconfig 대상에서는 이름 붙은 그룹이 TS1503 오류다.
  - 그래서 `preview.ts`는 번호 그룹에 eslint-disable을 붙였다.
- 문제: docs의 `eslint .`가 `storybook-static`에서 멈췄다. lint 대상 경로를 명시해서 해결했다.
- 문제: ego-browser 백그라운드 탭에서는 프레임이 돌지 않는다.
  - scroll 이벤트가 생기려면 `page.mouse.wheel`을 쓰거나 스크린샷으로 프레임을 진행시킨다.
  - `element.click()`에는 pointerdown이 없다. `page.mouse.click`을 쓴다.
- 미확인
  - Safari·Firefox 실기기
  - 실제 터치 기기
  - 스크린리더 실청취: Snackbar, Calendar 달 변경 알림, Carousel
  - Modal 본문을 실제로 스크롤할 때 Select 동작

## 6. 주의사항
- 건드리면 안 되는 파일·설정
  - 새 공개 컴포넌트는 `packages/ui/package.json`의 `exports`와 `tsup.config.ts` entry 둘 다에 넣는다. 내부 조각(`floating.ts`, `sticky.ts`, `select-popup.tsx`, `field-message.tsx` 등)은 넣지 않는다.
  - `packages/tokens/theme.css` 끝의 다크 블록 2개는 항상 같은 값이어야 한다.
  - `packages/ui/tsconfig.json`의 `paths`(react 타입 고정)를 지우면 swiper 타입 오류가 다시 난다.
  - `select-popup.tsx`의 `useTopLayerList`를 바꾸면 다음을 확인한다.
    - Select, TextFieldSelect, Calendar 년·월, DatePicker
    - `Samples/SelectOverflow`
- 알려진 함정
  - 훅을 쓰는 공개 컴포넌트는 맨 위에 `"use client";`를 둔다. 훅을 쓰는 다른 진입점을 import해도 둔다(Pagination). 청크에는 지시어가 남지 않기 때문이다.
  - `@acme/ui` 안에서는 React 18과 19 타입을 둘 다 통과해야 한다. 바꾼 뒤에는 docs 타입체크도 돌린다.
  - lint에서 걸리는 것
    - `includes`
    - TSDoc 안의 꺾쇠 괄호
    - 중첩 삼항
    - 비트 연산(no-bitwise)
    - useState 이름 규칙(hook-use-state)
  - 타입체크가 남긴 `*.tsbuildinfo`는 커밋하지 않고 지운다.
  - 이 PC에는 `python`이 없다.
  - 새 스토리 파일을 추가하면 Storybook을 다시 띄워야 한다.
- 작업 규칙(세션 합의, 새 세션에서 다시 확인)
  - 커밋·push·PR·merge·브랜치 삭제·Vercel·설정 변경은 매번 따로 승인받는다. 원격 main 보호 규칙은 바꾸지 않는다.
  - 브랜치는 merge된 것만, 5가지 조건을 확인하고 보고한 뒤 승인을 받아 지운다.
  - 다운로드(Figma 에셋, 패키지 설치)는 채팅에서 명시적으로 승인받는다.
  - 커밋 전 검토와 확인
    - 코드를 커밋하기 전에 `pre-commit-simplify`(Opus 1개)로 검토한다.
    - Figma 확인은 figma-inspector(Sonnet)에 맡긴다.
    - 브라우저 확인은 ego-browser로 한다.
  - 판단이 갈리는 동작이나 API는 구현하기 전에 묻는다. 확인하지 못한 항목은 통과로 쓰지 않는다. CI는 폴링하지 않는다.

## 7. 실행 방법
```bash
# 작업 폴더: D:/workspace/playground/PDS (.nvmrc = 26)
pnpm install
# Storybook: Claude 앱에서는 preview_start("storybook"), 터미널에서는
pnpm --filter docs dev
# 검증 (자동 테스트 없음)
pnpm lint
cd packages/ui && npx tsc --noEmit      # icons, apps/docs도 같은 방식
pnpm turbo run build --filter=web
```

## 8. 관련 파일
- `packages/ui/src/field-message.tsx`: `joinIds`(aria-describedby 합치기)
- `packages/ui/src/field-input.tsx`: `useMergedRef`
- `packages/ui/src/carousel.tsx`: 자동 재생 정지, 보이지 않는 슬라이드 inert
- `packages/ui/src/snackbar.tsx`: status, 액션이 있을 때 저절로 닫지 않는 처리
- `packages/ui/src/calendar.tsx`, `date-picker.tsx`: 기간 라벨, 달 변경 알림, 키보드 경로 문서
- `packages/icons/src/types.ts`: IconData(크기 하나 이상)
- `.github/workflows/ci.yml`: lint, build, icons 타입체크
- `packages/ui/src/floating.ts`: Tooltip·Popover 위치. 다음에 할 일 3번의 대상
- `docs/handoff/archive/2026-11-20-02.md`: 직전 인수인계
- 관련 링크
  - Figma `PDS_v2_leejw`(fileKey `jaF0jPAMqPXRfNNIAOSwgb`, 주소는 별도 관리)
  - GitHub `origin`(Private): PR #35, #36, #37, #38

## 9. 새 세션 시작 지시문
> `D:/workspace/playground/PDS`에서 docs/handoff/CURRENT.md를 읽고 현재 상태를 짧게 요약해 확인받아. 먼저 현재 브랜치, 미커밋 변경, `main`과 `origin/main`이 같은지 확인해. "3. 다음에 할 일"은 사용자가 고른 것부터 진행하고, 커밋·push·PR·merge·브랜치 삭제·Vercel 작업은 승인 없이 하지 마.
