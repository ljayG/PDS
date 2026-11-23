# 인수인계 — 2026-11-23-03

> 새 세션은 이 문서만 읽고 바로 이어서 작업할 수 있어야 합니다.
> 접속 정보·토큰·고객사 내부 정보는 적지 않습니다. (위치만 표기: "별도 관리")

## 1. 한 줄 요약
오늘 세 가지를 main에 merge했다: Tooltip·Popover 스크롤 흔들림 수정(PR #39), Thumbnail 추가(PR #40), DatePicker 잘못된 직접 입력 안내(PR #41). 브랜치는 `main` 하나뿐이다.

## 2. 현재 상태
- 작업 폴더: `D:/workspace/playground/PDS`. Claude 앱 메인 세션에서 작업한다.
- 브랜치: `main` 하나다. 원격과 로컬이 같다. 작업 브랜치는 merge한 뒤 5가지 조건을 확인하고 삭제했다.
- 마지막 커밋: `6fb3d0b` (Merge PR #41 fix/date-picker-input-guide). 이 문서 갱신은 아직 커밋하지 않았다.
- 빌드/테스트
  - PR #39, #40, #41 CI 성공(lint, build, Vercel 3개)
  - 로컬
    - 타입체크 통과: ui, docs
    - `ui` 전체 lint 통과
    - `pnpm turbo run build --filter=web` 통과(PR #40)
- 완료한 것(2026-11-23-01 이후)
  - [x] Tooltip·Popover 스크롤 흔들림 수정(PR #39)
    - 원인: `floating.ts`가 fixed 좌표를 scroll 이벤트마다 JS로 다시 계산했다. 그래서 한 프레임씩 늦게 따라왔다. 측정해 보니 스크롤한 프레임마다 스크롤 양만큼 어긋났다.
    - 수정: Select(PR #33)와 같은 방식으로 바꿨다.
      - 페이지 스크롤: 문서 좌표(absolute)로 둔다.
      - anchor positioning을 지원하면 `calc(anchor(left/top) + px)`로 트리거에 붙인다.
      - fixed·top layer 조상이 있거나 Popover API가 없으면 fixed로 둔다.
      - 뒤집기, 가장자리 밀기, 꼬리 위치는 JS로 계산하던 그대로다. 값은 소수 둘째 자리에서 잘라 같은 값이면 다시 렌더하지 않는다.
      - `position-visibility: always`로 기존 동작(가려져도 보임)을 유지했다.
    - 결과: 페이지 스크롤에서 어긋남 0(anchor 지원·미지원 모두). 스크롤 상자 안은 Select와 같은 DOM 측정 한계로 60px이 측정된다(눈으로는 확인하지 않음).
  - [x] Thumbnail 추가(PR #40, `@acme/ui/thumbnail`)
    - Figma `11431:63433`. props는 `src`, `alt`(필수, 장식이면 `""`), `ratio`(1:1 기본, 4:3, 16:9, 3:4), `className`
    - 폭은 부모를 따르고 aspect로 높이를 정한다. 이미지는 `object-cover`이고 radius는 0이다.
    - 이미지가 없거나 실패하면 `surface-neutral-subtler` 배경만 그린다(Avatar와 같은 failedSrc 방식). 빈 상태도 `role="img"`로 alt를 읽는다.
    - span으로 그린다. 누르는 동작은 쓰는 쪽이 링크나 버튼으로 감싼다.
    - Storybook 측정 결과가 Figma와 같다: 240x240, 240x180, 240x135(3:4는 240x320).
  - [x] DatePicker 입력 안내(PR #41, PR #38에서 미룬 항목)
    - 잘못된 직접 입력(없는 날짜, min/max 밖, 기간 순서 뒤바뀜, 기간 한쪽만)은 조용히 되돌리지 않는다.
      - 입력한 글자를 둔 채 오류를 보여 준다: 빨간 테두리, `aria-invalid`, "올바른 날짜를 입력해 주세요".
      - `onChange`는 부르지 않는다.
      - 다시 입력하거나, 올바른 값이 반영되거나, 달력에서 적용하면 오류가 사라진다.
    - 이 오류는 blur 뒤에도 생길 수 있어 `role="alert"`로 알린다. 메시지 key를 바꿔 새로 그린다. 쓰는 쪽 `error`가 우선하고, 그때는 alert를 쓰지 않는다.
    - 형식 안내 "입력 형식 YYYY.MM.DD, 예: 2025.12.10"은 sr-only로 `aria-describedby`에 늘 연결했다. 화면은 placeholder 그대로다.
    - 오류 상태는 `typed` 상태 안(`invalid`)에 둔다. 글자와 함께 지워진다.
    - Storybook 시나리오 10개를 확인했다(시트 적용으로 오류가 지워지는 것 포함).
- 진행 중인 것: 없음

## 3. 다음에 할 일 (우선순위 순)
1. 다음 컴포넌트나 개선 요청을 받는다(Figma 링크).
2. PR #39에서 확인하지 못한 것을 본다.
   - Modal·BottomSheet 안 Tooltip·Popover(fixed 경로)
   - 화면 가장자리에서 뒤집히거나 밀리는 순간
   - 스크롤 상자 안에서 눈으로 본 흔들림
3. CI에 docs 타입체크를 넣을지 검토한다. 지금은 로컬에서만 통과를 확인했다.
4. 디자이너에게 전달할 것을 모아 전한다. 각 PR 본문에 있다.
   - Thumbnail(PR #40 본문)
     - 3:4 variant가 없다(가이드 글에만 있음).
     - 빈 상태와 로딩 상태 디자인이 없다.
     - 가이드의 `object-fit: cover` 문장이 모순된다("잘리지 않고"라고 적었지만 cover는 잘린다).
   - DatePicker(PR #41): 직접 입력 오류 문구 "올바른 날짜를 입력해 주세요"를 Figma 정의 없이 정했다. 날짜 입력 필드 자체가 Figma에 없다.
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
5. 이전 문서에 남은 것(`archive/2026-11-19-02.md`의 3번)
   - Figma dark 값
   - PR #19 보류 항목
   - 다크모드 Toggle
   - 두 색 아이콘
6. 전체 로드맵: React 컴포넌트·Storybook → Vue 컴포넌트와 Storybook(Nuxt) → Next·Nuxt 샘플 페이지

## 4. 결정 사항과 이유
| 결정 | 이유 | 버린 대안 |
|---|---|---|
| Tooltip·Popover는 문서 좌표 + anchor positioning(Select와 같은 방식) | JS로 좌표를 고치면 스크롤보다 한 프레임 늦다 | fixed 좌표 + scroll마다 재계산 |
| 뒤집기·가장자리 밀기·꼬리 계산은 JS로 유지하고, anchor는 트리거 기준 거리로만 쓴다 | 기존 배치 규칙을 그대로 두면서 스크롤만 브라우저에 맡긴다 | anchor fallback(position-try)으로 전부 옮기기 |
| `position-visibility: always` | 미지원 브라우저·이전 동작과 같게(가려져도 보임) | Chrome 기본값(anchors-visible), Select처럼 가려지면 닫기 |
| Thumbnail 비율 4개(3:4 포함) | 가이드 글이 세로형 용도를 명시 | Figma variant 3개만 |
| Thumbnail 빈 상태는 배경색만 | Figma 더미의 X자는 자리 표시로 봄 | X자 SVG 그리기 |
| Thumbnail 클릭은 쓰는 쪽이 감싼다(span) | Card·Chip·List 슬롯에 그대로 넣고, Figma에 없는 hover 스타일을 만들지 않음 | href·onClick props |
| 이미지 실패 처리 공통 훅은 아직 만들지 않음 | Avatar와 3~4줄 중복, 쓰는 곳 2곳 | `useImageFallback` 추출 |
| DatePicker 형식 안내는 스크린리더에만(sr-only) | 사용자 선택. 화면 레이아웃을 바꾸지 않음 | 화면에 기본 힌트 표시, 그대로 두기 |
| DatePicker 잘못된 입력은 글자를 두고 오류 표시 | 고치기 쉽고, 왜 반영되지 않았는지 알 수 있다 | 되돌리고 오류 표시, 조용히 되돌리기(이전) |
| DatePicker 오류 문구는 하나("올바른 날짜를 입력해 주세요") | 사용자 선택 | 원인별 문구 4개(형식, 범위, 순서, 한쪽만) |
| 이전 결정 | 유지 | `archive/2026-11-23-01.md` 4번 |

## 5. 막힌 점 / 미해결 이슈
- 문제: 스크롤 상자 안에서 anchor로 붙인 요소는 DOM 측정(rAF의 getBoundingClientRect)으로 같은 프레임 정렬을 확인할 수 없다. Select(PR #33)도 같은 값(스크롤 양만큼)이 나온다. 확인하려면 눈으로 봐야 한다.
- 문제: Storybook 개발 서버는 새 컴포넌트 파일의 Tailwind 클래스를 스캔하지 않는다. `touch`로도 안 된다. 다시 띄워야 한다.
- 문제: ego-browser
  - 백그라운드 탭에서는 프레임이 돌지 않는다. 스크린샷을 찍어 프레임을 진행시킨다.
  - 새 task space에서는 `page.focus()`가 focusin을 일으키지 않을 수 있다. Tooltip은 마우스를 트리거 밖에 둔 채 `keyboard.press("Tab")`으로 연다. 클릭으로 열면 마우스가 벗어날 때 닫힌다.
- 미확인
  - Safari·Firefox 실기기
  - 실제 터치 기기
  - 스크린리더 실청취: Snackbar, Calendar 달 변경 알림, Carousel, Thumbnail, DatePicker(오류 alert, 형식 안내)
  - Modal 본문을 실제로 스크롤할 때 Select 동작

## 6. 주의사항
- 건드리면 안 되는 파일·설정
  - 새 공개 컴포넌트는 `packages/ui/package.json`의 `exports`와 `tsup.config.ts` entry 둘 다에 넣는다. 내부 조각(`floating.ts`, `sticky.ts`, `select-popup.tsx`, `field-message.tsx` 등)은 넣지 않는다.
  - `packages/tokens/theme.css` 끝의 다크 블록 2개는 항상 같은 값이어야 한다.
  - `packages/ui/tsconfig.json`의 `paths`(react 타입 고정)를 지우면 swiper 타입 오류가 다시 난다.
  - `select-popup.tsx`의 `useTopLayerList`를 바꾸면 다음을 확인한다.
    - Select, TextFieldSelect, Calendar 년·월, DatePicker
    - `Samples/SelectOverflow`
  - `floating.ts`의 `useFloating`을 바꾸면 Tooltip과 Popover를 둘 다 확인한다. anchor를 지원할 때와 지원하지 않을 때(`CSS.supports`를 막음)를 둘 다 본다.
  - DatePicker의 `commit`을 바꾸면 직접 입력 시나리오를 다시 본다: 없는 날짜, 범위 밖, 기간 한쪽만, 기간 순서, 다시 입력, 시트 적용.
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
  - 새 스토리나 컴포넌트 파일을 추가하면 Storybook을 다시 띄워야 한다. 그래야 스토리 목록과 Tailwind 클래스가 반영된다.
  - 지금 6006의 Storybook은 이전 세션이 앱 미리보기(`preview_start("storybook")`)로 띄운 것이다. 세션이 끝나면 꺼질 수 있다.
- 작업 규칙(세션 합의, 새 세션에서 다시 확인)
  - 커밋·push·PR·merge·브랜치 삭제·Vercel·설정 변경은 매번 따로 승인받는다. 원격 main 보호 규칙은 바꾸지 않는다.
  - 브랜치는 merge된 것만, 5가지 조건을 확인하고 보고한 뒤 승인을 받아 지운다.
  - 다운로드(Figma 에셋, 패키지 설치)는 채팅에서 명시적으로 승인받는다.
  - 커밋 전 검토와 확인
    - 코드를 커밋하기 전에 `pre-commit-simplify`(Opus 1개)로 검토한다.
    - Figma 확인은 figma-inspector(Sonnet)에 맡긴다.
    - 브라우저 확인은 ego-browser로 한다.
  - 판단이 갈리는 동작이나 API는 구현하기 전에 묻는다. 확인하지 못한 항목은 통과로 쓰지 않는다. CI는 폴링하지 않는다.
  - 새 컴포넌트와 동작 변경은 브랜치(`feat/<name>`, `fix/<name>`)에서 작업하고 PR로 올린다. merge는 merge commit 방식이다(`--delete-branch`는 쓰지 않는다).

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
- `packages/ui/src/floating.ts`: Tooltip·Popover 위치(문서 좌표, anchor, fixed 경로)
- `packages/ui/src/select-popup.tsx`: `useTopLayerList`(같은 방식의 Select 목록)
- `packages/ui/src/thumbnail.tsx`, `thumbnail.stories.tsx`: Thumbnail
- `packages/ui/src/avatar.tsx`: 이미지 실패 처리(Thumbnail과 같은 방식)
- `packages/ui/src/date-picker.tsx`: 직접 입력 반영(`commit`), 입력 오류, 형식 안내
- `packages/ui/src/field-message.tsx`: `pickMessage`, `FieldMessage`(role), `joinIds`
- `docs/handoff/archive/2026-11-23-02.md`: 직전 인수인계
- 관련 링크
  - Figma `PDS_v2_leejw`(fileKey `jaF0jPAMqPXRfNNIAOSwgb`, 주소는 별도 관리). Thumbnail `11431:63433`
  - GitHub `origin`(Private): PR #39, #40, #41

## 9. 새 세션 시작 지시문
> `D:/workspace/playground/PDS`에서 docs/handoff/CURRENT.md를 읽고 현재 상태를 짧게 요약해 확인받아. 먼저 현재 브랜치, 미커밋 변경, `main`과 `origin/main`이 같은지 확인해. "3. 다음에 할 일"은 사용자가 고른 것부터 진행하고, 커밋·push·PR·merge·브랜치 삭제·Vercel 작업은 승인 없이 하지 마.
