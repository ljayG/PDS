# 인수인계 — 2026-11-12-02

> 새 세션은 이 문서만 읽고 바로 이어서 작업할 수 있어야 합니다.
> 접속 정보·토큰·고객사 내부 정보는 적지 않습니다. (위치만 표기: "별도 관리")

## 1. 한 줄 요약
이전 인수인계(18종) 이후 DatePicker·TextField 보강과 Chip, Tag, TagList, List, Badge, DataCell, Table, Avatar를 추가했고 컴포넌트별 Figma 샘플 스토리(`Samples/*`)를 만들었다. 다음 구현 대상은 아직 정하지 않았다.

## 2. 현재 상태
- 브랜치: `main` (`origin/main`과 같음, 작업 브랜치 없이 `main`에 바로 커밋)
- 마지막 커밋: 이 문서 커밋(인수인계 2026-11-12-02, 커밋 전 검토 스킬 변경 포함). 직전 코드 커밋은 `4899a79` (Avatar 추가)
- 빌드/테스트: 통과. `cedbc8d`까지 CI(lint, build) 성공. `4899a79`는 로컬에서 lint·tsc·build 통과, 이 문서와 함께 푸시해 CI 결과는 아직 확인하지 않음. 자동 테스트는 없고 lint·빌드·타입체크·Storybook 확인으로 검증한다.
- 완료한 것(이전 인수인계 이후):
  - [x] DatePicker: 텍스트로 직접 입력(`YYYY.MM.DD` 등), 달력 아이콘으로 열기, 달력 줄 수 가변(필요한 주만)
  - [x] TextField: `layout` row/full, `appearance` fill, 보안 아이콘, `action` 슬롯, 이메일 도메인 자동완성(`emailDomains`, 앞글자 일치, 일치 부분 primary 색)
  - [x] TextFieldMulti(카드번호처럼 칸 나눠 입력, 자동 이동), TextFieldSelect 앞 셀렉트 폭 제한
  - [x] Select 목록이 화면 아래에서 위로 열림(`useListPlacement`), SearchBar 일치 강조와 한글 조합 중 깜빡임 보완
  - [x] Chip: ChipGroup(single/multi), Chip(indicator border/check, icon·checkedIcon), ChipCard(grid/list), ChipAction
  - [x] Tag: TagSorting(글자 버튼 + x 삭제), TagButton, TagList(닫힘 한 줄 가로 스크롤 + 마우스 끌기, 넘칠 때만 펼침 버튼, 삭제 후 포커스 이동)
  - [x] List(ul, `role="list"` Safari 보정, divider), ListItem(link/컨트롤 라벨/trailing)
  - [x] Badge: 라벨(outline/solid/solid-pastel × 8색 × large/medium), 알림(dot/count `+99`/status `N`)
  - [x] DataCell(dl/dt/dd, 라벨 3 × 값 5 크기, 값 색 4종), Table(시맨틱 표, 정렬 버튼, 셀 sticky, bordered, colspan/rowspan), Avatar(5크기, 이니셜, 배지)
  - [x] 샘플 스토리: `Samples/TextField`, `Samples/List`, `Samples/DataCell`, `Samples/Table`
  - [x] 공용 조각: `icon-paths.ts`(close, chevron-down 경로), `story-parts.tsx`(스토리용 avatar 자리표시, 인증 아이콘)
- 진행 중인 것:
  - [ ] 없음

## 3. 다음에 할 일 (우선순위 순)
1. 마지막 푸시의 CI 결과를 확인한다(`gh run list --limit 3`).
2. 다음 구현 대상을 사용자에게 정해 받는다. 새 컴포넌트라면 Figma 노드 링크도 받는다.
3. (후보) 아직 없는 컴포넌트: status bar, top app bar, Tab(List·Table 샘플에서 빠진 상단), 이 중 무엇이 PDS 범위인지 확인.
4. (후보) Figma 아이콘 에셋(정렬 화살표, 필터, check_circle, 인증 등)을 받을지 결정. 지금은 임시로 그린 아이콘.
5. (후보) 이전 인수인계에서 남은 것: Select 드롭다운이 `overflow` 부모 안에서 잘리는 문제, TextFieldSelect '직접입력'·Select 다중 선택, `apps/web` 페이지에서 컴포넌트 사용.

## 4. 결정 사항과 이유
| 결정 | 이유 | 버린 대안 |
|---|---|---|
| 판단이 갈리는 동작·API는 구현 전에 질문(AskUserQuestion)으로 확인 | 사용자 지침(전역 CLAUDE.md, 메모리) | 구현 후 보고 |
| Figma 확인은 figma-inspector(Sonnet)에 맡기고, 필요한 항목만 받고 구현 비교는 코드 값으로 | 토큰 절약(사용자 요청) | 스크린샷 대조, 장문 보고 |
| 커밋 전 검토는 Sonnet 에이전트 1개가 4관점을 한 번에 | Avatar 시험에서 토큰 약 1/4(6.2만 vs 25만), 실제 버그도 찾음 | 에이전트 4개 |
| 화면 확인은 ego lite, 숫자 측정 우선, 스크린샷은 꼭 필요할 때만 | 토큰 절약, 사용자 지정 브라우저 | 내장 브라우저, 매번 스크린샷 |
| Figma 변수 이름대로 토큰 추가(값이 기존 토큰과 같아도) | Figma와 1:1 대응 유지 | 값이 같은 기존 토큰 재사용 |
| Badge 하나에 라벨·알림 type 모두, count는 `max` 넘으면 Figma대로 `+99`, warning solid는 글자를 어둡게 | 사용자 선택, 대비 1.9:1이라 WCAG 미달 | BadgeAlert 분리, 흰 글자 |
| DataCell은 `dl`, 라벨 기본 색 회색(text-subtle) | 라벨-값 짝을 스크린리더가 읽음, 사용자 확인 | List(ul/li) 재사용, 검정 |
| Table 선은 `border-separate` + 셀마다 아래·오른쪽 선, 첫 열 고정은 셀 `sticky` | colspan/rowspan, sticky에서 선이 끊기지 않게. rowspan 행에서 n번째 셀 선택자가 틀어짐 | `border-collapse`, 행 선, 표 전체 `stickyFirstColumn` |
| TagList는 닫힘 상태 가로 스크롤 + 마우스 끌기(4px 넘으면 클릭 무시), 끝 여백 64px, 삭제 후 같은 자리로 포커스 | 사용자 요청, 접근성(포커스 유실 방지) | 잘림만 |
| ListItem 오른쪽은 자유 슬롯(`trailing`), 링크 행은 행 전체가 a/button, 컨트롤 행은 `controlId`로 라벨 연결 | 사용자 선택, 중첩 인터랙티브 회피 | Add 타입 prop |
| Avatar는 Figma 모서리값(둥근 사각형) + 토큰 추가, 이미지 없으면 이니셜 | 사용자 선택 | 원형 |

## 5. 막힌 점 / 미해결 이슈
- 문제: Figma 아이콘 SVG path를 받지 못한다.
  - 시도한 것: `get_design_context`가 만료형 에셋 URL만 줘서, 에셋 다운로드 없이 임시 아이콘을 직접 그렸다(주석에 표시).
  - 필요한 것: 에셋 다운로드 허락 또는 아이콘 세트 제공.
- 문제: Figma 제목 크기 이름이 theme.css와 한 단계 어긋난다(Figma heading/medium 20 = 우리 `text-heading-small`, heading/xsmall 16은 theme에 없음).
  - 시도한 것: 값 기준으로 대응.
  - 필요한 것: Figma 변수 모드 확인.
- 문제: Select 드롭다운이 `overflow` 부모 안에서 잘릴 수 있다(이전부터). 위치 계산 방식은 사용자 결정 필요.

## 6. 주의사항
- 건드리면 안 되는 파일·설정:
  - `packages/ui/package.json`의 `exports`와 `tsup.config.ts`의 entry: 새 컴포넌트는 둘 다에 추가한다.
  - 공용 조각(`overlay.tsx`, `sheet-layout.tsx`, `select-popup.tsx`, `field-input.tsx`, `field-message.tsx`, `date-utils.ts`, `icon-paths.ts`, `email-autocomplete.tsx`)과 다른 컴포넌트가 쓰는 컴포넌트(Badge는 List·Avatar가, ButtonIcon은 TagList가 씀)를 고치면 관련 스토리를 모두 확인한다.
  - `.claude/launch.json`의 `--no-open`.
- 알려진 함정(실행 순서, 환경 차이 등):
  - 훅을 쓰는 공개 컴포넌트는 맨 위에 `"use client";`.
  - `tailwind-merge`가 없어 같은 속성 클래스(예: `min-w-20`과 `min-w-24`, `px-2`와 `px-0`)를 함께 두면 어느 쪽이 적용될지 보장되지 않는다. 오른쪽 선 색처럼 겹칠 때는 `border-r-*`처럼 방향별 색을 쓴다.
  - dts 빌드 lib가 낮아 `Array.prototype.includes`를 쓰면 `pnpm build`가 실패한다(`some`을 쓴다). `tsc --noEmit`은 통과하므로 빌드까지 돌려 본다.
  - Storybook 확인은 6007 포트로 따로 띄운다(6006은 사용자가 씀). 강제 종료 뒤 `apps/docs/node_modules/.cache/storybook/.../dev-server/` 캐시 파일이 깨지면 그 파일만 지운다.
  - 6006 Storybook에서 새 스토리 파일이 안 보이면 재시작해야 한다.
  - 로컬은 Windows, CI는 Linux. 파일명 대소문자를 맞춘다.

## 7. 실행 방법
```bash
# 설치
pnpm install
# 실행
pnpm dev                    # web(3000) + docs(6006) + ui watch
pnpm --filter docs dev      # Storybook만
# 테스트 (자동 테스트 없음)
pnpm lint
pnpm turbo run build --filter=web   # ui dts 빌드까지 확인
npx tsc --noEmit            # 각 패키지에서 타입체크
```

## 8. 관련 파일
- `CLAUDE.md` — 프로젝트 규칙
- `packages/ui/src/*.tsx` — 컴포넌트, `*.stories.tsx` — 스토리, `*-samples.stories.tsx` — Figma 샘플 화면
- `packages/ui/src/story-parts.tsx` — 스토리 전용 자리표시 조각(exports 미등록)
- `packages/ui/src/icon-paths.ts` — 공유 아이콘 경로(exports 미등록)
- `packages/tokens/theme.css` — 디자인 토큰
- `.claude/agents/figma-inspector.md` — Figma 확인 에이전트(Sonnet)
- `.claude/skills/pre-commit-simplify/SKILL.md` — 커밋 전 검토 스킬(에이전트 1개 방식)
- `.github/workflows/ci.yml` — CI(lint, build)
- 관련 링크: Figma `PDS_v2`(파일 주소는 별도 관리). 이번 노드: Text field `11359:89991`, Chip `11364:50878`, Tag `11365:1692`, List item `11418:35342`, Data cell `11418:37245`, Badge `11389:86600`, Table `11389:88394`, Avatar `11429:3365`. 이전 노드는 `archive/2026-11-12-01.md` 참고

## 9. 새 세션 시작 지시문
> docs/handoff/CURRENT.md를 읽고, "3. 다음에 할 일"의 1번부터 이어서 진행해줘. 시작 전에 이해한 현재 상태를 짧게 요약해서 확인받아.
