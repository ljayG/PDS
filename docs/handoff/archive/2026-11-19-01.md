# 인수인계 — 2026-11-19-01

> 새 세션은 이 문서만 읽고 바로 이어서 작업할 수 있어야 합니다.
> 접속 정보·토큰·고객사 내부 정보는 적지 않습니다. (위치만 표기: "별도 관리")

## 1. 한 줄 요약
2026-11-18-02 이후 브레이크포인트, 아이콘 공통화 1·2단계, CI Node 24, Pagination, SegmentedControl, 외부 리뷰(안티그래비티) 반영을 main에 merge했다(PR #13~#19, Tag·Table 아이콘은 main 직접 커밋). 지금 브랜치는 `main` 하나뿐이고 main CI 성공 상태다.

## 2. 현재 상태
- 작업 폴더: `D:/workspace/playground/PDS` (Claude 앱 단독 작업)
- 브랜치: `main` 하나(원격·로컬 같음). 작업 브랜치는 모두 merge 후 삭제(5개 조건 보고·승인).
- 마지막 커밋: `a1c017c` (Merge PR #19 fix/review-items). 이 문서 갱신은 아직 커밋 전.
- 빌드/테스트: main CI 성공(lint + `@acme/ui` typecheck + build, 경고 없음). 로컬 `pnpm --filter @acme/ui typecheck`, `turbo run lint build --filter=web --filter=docs --filter=@acme/ui` 통과.
- 완료한 것(2026-11-18-02 이후)
  - [x] PR #13: 브레이크포인트를 Figma 값(360, 768, 1024, 1280, 1440)으로, 이름은 Tailwind(`sm`~`2xl`)
  - [x] PR #14: 아이콘 공통화 1단계. `@acme/icons`(데이터, 빌드 없이 TS 원본) + 공개 `Icon`(`@acme/ui/icon`), `icon-paths.ts` 대체
  - [x] PR #15: CI 액션 Node 24 버전(checkout v7, setup-node v7, pnpm/action-setup v5)
  - [x] PR #16: 아이콘 공통화 2단계. PDS_asset 원본(search, certified, calendar, arrowDropDown, bell, menu) 추가, SearchBar·TextField 자물쇠·Calendar·DatePicker·스토리를 `Icon`으로. 내부 조각 `icon-paths.tsx`(`IconPaths`). Storybook 소스 보기에서 아이콘 데이터 대신 `icon={search}`로 보이는 `docs.source.transform`
  - [x] main 직접 커밋 `e502ca7`: Tag 삭제는 `icon/x_small`, Table 정렬은 `icon/arrow-sort-both`(한 색)
  - [x] PR #17: Pagination(`number`, `number-simple`, `number-button`, `select`). Select에 `listClassName` 옵션 추가
  - [x] PR #18: SegmentedControl(block, inline, 선택 표시 슬라이딩), 토큰 `--shadow-segmented`
  - [x] PR #19: 외부 리뷰 반영(Calendar 하이드레이션, 끌기 뒤 클릭 막힘, Tabs id 인코딩, `SearchBarProps` export, grid 주석, CI typecheck) + 끌기 공용 훅 `useDragScroll` + 추가 리뷰(TextFieldMulti 배열 길이·ref, Card 누르는 카드의 action·footer 타입 차단, ChipGroup `name`)
- 진행 중인 것: 없음

## 3. 다음에 할 일 (우선순위 순)
1. 다음 컴포넌트를 받는다(Figma 링크). 남은 후보: tooltip, popover, alert(Overlay), bottom tab bar(노드 `11359:82829` 확인함, 아직 구현 안 함), breadcrumb, status bar.
2. 보류한 리뷰 항목(PR #19 본문): ButtonIcon·ButtonFloating disabled 모양(디자인 확정 후), Select 목록 오른쪽 클램핑과 열린 상태에서 locked 전환, Avatar `src=""`, TopAppBar search 뒤로가기 없을 때 왼쪽 여백·빈 `h1`, Overlay `motion-reduce`, Storybook `viteFinal` resolve 병합, 소스 보기 아이콘 이름 매핑(path 공유 시). `react-library.json` lib(ES2015) 상향 검토.
3. 아이콘 남은 것: FieldMessage 상태 아이콘(Figma 원본이 두 색), FieldInput 지우기(원형 X, PDS_asset에 대응 없음), Select 체크(크기별 선 굵기)는 그대로 둠. 두 색 아이콘을 `Icon`으로 그릴지 정하면 옮긴다.
4. 사용자가 디자인 스타일 페이지 외 추가 자료를 주기로 했다. 받으면 토큰 차이(5번 막힌 점)와 함께 정리.
5. 후속 후보: SearchBar 회색 채움형(TopAppBar search용, Figma `11023:44192`), List 화살표를 `arrowRight`로, 스토리 `w-87.5` 정리(전역 decorator), Accordion 화살표 색 확인, TextFieldSelect '직접입력', Select 다중 선택, Figma PDS_asset 이름 오타(`veiw_all`, `pannel_open`, `curser`, `icon / img`, `X_twitter`, `icon/filter` 중복) 디자이너 전달.
6. 전체 로드맵: React 컴포넌트·Storybook → 같은 디자인의 Vue 컴포넌트와 Storybook(Nuxt) → Next(`apps/web`)·Nuxt 샘플 페이지. 토큰(`@acme/tokens`)과 아이콘 데이터(`@acme/icons`) 공유.

## 4. 결정 사항과 이유
| 결정 | 이유 | 버린 대안 |
|---|---|---|
| 브랜치는 자동으로 만들지 않는다. 문서·오탈자·주석·작은 수정은 main, 새 컴포넌트·공통 코드·의존성·배포 설정·실험은 브랜치를 제안. 이어서 할 땐 기존 브랜치. 시작 전 현재 브랜치·미커밋 확인 | 사용자 지정(2026-11-19) | 작업마다 브랜치 |
| 아이콘 원본은 PDS_asset 24px 하나. 크기별 그림은 `Icon` `size`로 줄여 쓴다 | 기존 크기별 path가 모두 24를 정확히 줄인 것과 같았다 | 크기별 path 유지 |
| 두 색·크기별 굵기 아이콘(FieldMessage 상태, Select 체크, Table 정렬 이전 모양)은 `Icon`으로 옮기지 않았다. Table 정렬은 사용자가 한 색(정렬된 열 보라, 아니면 회색) 선택 | `Icon`은 currentColor 한 색 | 다색 Icon API |
| Storybook 소스 보기: `preview.ts`의 `docs.source.transform`이 path로 `@acme/icons` 이름을 찾아 `icon={name}`으로 | 렌더된 요소를 JSX로 다시 써서 변수 이름이 사라짐 | 스토리마다 source.code |
| Pagination: 제어 컴포넌트, 버튼 + `onPageChange`. 말줄임은 현재 페이지 가운데 연속 묶음 + … + 마지막(앞 번호는 말줄임 없이 사라짐). number 3개, number-button 5개(350 폭). number-simple은 5개 창만. 화살표는 한 페이지씩. load more는 Button(tertiary small) 예시만 | 사용자 선택 | 첫·끝 고정, 링크식, load more 컴포넌트 |
| SegmentedControl: 네이티브 radio(투명 input, Chip 방식), hover 없음·pressed만, 선택 표시 슬라이딩 | 사용자 선택. 배경이 hover 색과 같아 hover가 안 보임 | button+role=radio, 색만 전환 |
| Calendar 오늘은 `useSyncExternalStore`(서버 스냅샷 undefined) | SSR(UTC)과 브라우저(KST) 날짜가 달라 하이드레이션 불일치 | today prop 주입 |
| 끌기 뒤 클릭 막기는 마우스 클릭(`detail` 1 이상)만, 공용 훅 `useDragScroll` | 키보드·스크린리더 클릭이 무시되지 않게, Tabs·TagList 중복 제거 | onKeyDown·cancel 개별 처리 |
| 외부 리뷰 중 `useLayoutEffect` SSR 경고, Overlay padding 충돌은 반영 안 함 | React 19에서 경고 없음, Tailwind v4 생성 순서로 의도대로 적용 | |
| 이전 결정(merge commit 방식, 브랜치 삭제 5개 조건, 아이콘 크기 7단계 등) | 유지 | `archive/2026-11-18-02.md` 4번 |

## 5. 막힌 점 / 미해결 이슈
- 문제: Figma MCP `get_design_context`·`get_variable_defs`가 페이지(canvas) 노드에서 "nothing selected" 오류를 낸다.
  - 시도한 것: `get_metadata`로 구조를 받고 하위 컴포넌트 노드로 다시 호출하면 대부분 성공.
  - 필요한 것: 계속 실패하면 사용자에게 Figma 앱에서 레이어 선택 요청.
- 문제: ego lite가 느릴 때(18~24fps) CSS 전환 중간 값을 숫자로 잴 수 없다. SegmentedControl 슬라이딩 중간 움직임은 미확인(최종 위치와 transition 설정만 확인).
  - 필요한 것: 측정 전에 rAF로 fps를 재고, 낮으면 사용자에게 ego 창을 앞으로 띄워 달라고 한다.
- 디자인 스타일 페이지(`4869:181080`)와 theme.css 차이(글자 크기 Display·heading-xlarge·body bold, 엘리베이션 level/다크·고대비, warning 10단계)는 그대로 미정리.
- 미확인: apps/web 실제 SSR에서 Calendar 하이드레이션 경고가 사라지는지(Calendar 사용 화면 없음), TextFieldMulti 짧은 defaultValue·소비자 ref(스토리 없음), Pagination 모바일 바텀시트, Pagination 화살표 radius(ButtonIcon small 6px)와 Figma `button__icon` 비교, Safari·Firefox·실기기.

## 6. 주의사항
- 건드리면 안 되는 파일·설정:
  - `packages/ui/package.json`의 `exports`와 `tsup.config.ts`의 entry: 새 공개 컴포넌트는 둘 다에 추가. 내부 조각(`icon-paths.tsx`, `drag-scroll.ts`, `select-popup.tsx` 등)은 등록하지 않는다.
  - 공용 조각을 고치면 쓰는 컴포넌트의 스토리를 모두 확인: `select-popup.tsx`(Select, SearchBar, Calendar, TextFieldSelect, Pagination), `drag-scroll.ts`(Tabs, TagList), `icon-paths.tsx`(Icon, Calendar), `field-input.tsx`, `field-message.tsx`, `overlay.tsx`, `sheet-layout.tsx`, `notice-viewport.tsx`.
  - `.claude/launch.json`의 `--no-open`.
- 알려진 함정:
  - 훅을 쓰는 공개 컴포넌트는 맨 위에 `"use client";`(Pagination, TopAppBar, Icon, ButtonIcon에는 없음).
  - `tailwind-merge`가 없어 같은 속성 클래스를 겹치지 않는다. `Icon`에 `size`를 주면 className에 `size-*`를 넣지 않고, ButtonIcon·ButtonText 안에서는 `size`를 생략.
  - `@acme/icons`는 빌드 없이 TS 원본이라 `apps/web` `transpilePackages`에 `@acme/ui`와 함께 있다. `apps/docs`도 `@acme/icons`를 의존성으로 가진다(소스 보기 변환).
  - 새 아이콘은 PDS_asset(fileKey는 메모리 `reference-figma-pds-v2`)에서 figma-inspector의 `download_assets`로 원본 SVG를 받아 path를 그대로 넣는다(직접 그리지 않음).
  - dts 빌드 lib가 낮아 `Array.prototype.includes` 금지(`some` 사용). TSDoc 주석에 `<`, `>`를 쓰면 lint 경고.
  - 셸에서 파일을 고치면 LF가 될 수 있다(`core.autocrlf=true`, git diff 영향 없음). 이 PC에는 `python`이 없다(node 사용). `tsc`는 `node ../../node_modules/.pnpm/typescript@5.5.4/node_modules/typescript/bin/tsc`로 직접 실행하거나 `pnpm --filter @acme/ui typecheck`.
  - Storybook은 비어 있는 포트(최근 6009)로 띄우고 확인 후 종료. 6006은 다른 경로 서버가 쓴다. `.claude/launch.json`은 바꾸지 않는다.
  - ego lite 클릭 좌표는 대상 요소에서 직접 구하고, 겹친 요소(TagList 오른쪽 끝 펼침 버튼 등)에 주의.
  - PR을 연달아 merge하면 앞 main CI는 `cancel-in-progress`로 취소 표시된다(정상).
- 작업 규칙(세션 합의, 새 세션에서 다시 확인):
  - 커밋·push·PR·merge·브랜치 삭제·Vercel·설정 변경은 매번 별도 승인. 원격 main 보호 규칙은 바꾸지 않는다.
  - 코드 커밋 전에는 `pre-commit-simplify`(Opus 1개) 검토. 몇 줄 수정·문서·설정만이면 생략하고 알린다.
  - 판단이 갈리는 동작·API는 구현 전에 묻는다. Figma 확인은 figma-inspector(Sonnet) 에이전트로.
  - 미확인 항목은 통과로 쓰지 않는다. CI는 폴링하지 않고 사용자에게 끝났는지 받는다.

## 7. 실행 방법
```bash
# 작업 폴더: D:/workspace/playground/PDS (.nvmrc = 26)
# 이 PC는 fnm으로 v26.13.1 사용. Windows는 npx.cmd.
fnm exec --using=26.13.1 -- npx.cmd --yes pnpm@9.9.0 install --frozen-lockfile
fnm exec --using=26.13.1 -- npx.cmd --yes pnpm@9.9.0 --filter docs exec storybook dev -p <빈 포트> -h 127.0.0.1 --no-open --ci --exact-port
# 검증 (자동 테스트 없음)
fnm exec --using=26.13.1 -- npx.cmd --yes pnpm@9.9.0 --filter @acme/ui typecheck
fnm exec --using=26.13.1 -- npx.cmd --yes pnpm@9.9.0 exec turbo run lint build --filter=web --filter=docs --filter=@acme/ui --cache=local:w
```

## 8. 관련 파일
- `packages/icons/src/index.ts` — 아이콘 데이터(close, arrowRight, arrowLeft, chevronDown, search, certified, calendar, arrowDropDown, bell, menu, xSmall, arrowSortBoth, ellipsisHorizontal)
- `packages/ui/src/icon.tsx`, `icon-paths.tsx` — 공개 Icon과 path 그리기 조각
- `packages/ui/src/pagination.tsx`, `pagination.stories.tsx` — Pagination
- `packages/ui/src/segmented-control.tsx`, `segmented-control.stories.tsx` — SegmentedControl
- `packages/ui/src/drag-scroll.ts` — 마우스 끌기 스크롤 훅(Tabs, TagList)
- `packages/ui/src/calendar.tsx` — 오늘 날짜 `useSyncExternalStore`
- `apps/docs/.storybook/preview.ts` — 메뉴 순서, 소스 보기 아이콘 이름 변환
- `.github/workflows/ci.yml` — lint + `@acme/ui` typecheck + build, Node 24 액션
- `docs/handoff/archive/2026-11-18-02.md` — 직전 인수인계
- 관련 링크: Figma `PDS_v2`, `PDS_asset`(파일 주소는 별도 관리, fileKey는 메모리). 노드: Pagination `11359:88207`, Segmented `11431:35934`, Bottom Tab Bar `11359:82829`, PDS_asset 시스템 아이콘 `4869:181080`. GitHub `origin`(Private), PR #13~#19.

## 9. 새 세션 시작 지시문
> `D:/workspace/playground/PDS`에서 docs/handoff/CURRENT.md를 읽고 현재 상태를 짧게 요약해 확인받아. 현재 브랜치와 미커밋 변경, `main`이 `origin/main`과 같은지 확인해. "3. 다음에 할 일"은 사용자가 고른 것부터 진행하고, 커밋·push·PR·merge·브랜치 삭제·Vercel 작업은 승인 없이 하지 마.
