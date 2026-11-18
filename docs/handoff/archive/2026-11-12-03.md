# 인수인계 — 2026-11-12-03

> 새 세션은 이 문서만 읽고 바로 이어서 작업할 수 있어야 합니다.
> 접속 정보·토큰·고객사 내부 정보는 적지 않습니다. (위치만 표기: "별도 관리")

## 1. 한 줄 요약
이전 인수인계(2026-11-12-02) 이후 Card와 Accordion을 추가했고, 커밋 전 검토를 Opus 에이전트 1개 방식으로 바꿨다. 다음 구현 대상은 아직 정하지 않았다.

## 2. 현재 상태
- 브랜치: `main` (`origin/main`과 같음, 작업 브랜치 없이 `main`에 바로 커밋)
- 마지막 커밋: 이 문서 커밋(인수인계 2026-11-12-03, 검토 스킬 Opus 전환 포함). 직전 코드 커밋은 Accordion 추가, 그 전은 `6ad5d01`(Card)
- 빌드/테스트: 통과. `303341c`까지 CI(lint, build) 성공. Card·Accordion은 로컬에서 lint·tsc·build 통과, 이 문서와 함께 푸시해 CI 결과는 아직 확인하지 않음. 자동 테스트는 없고 lint·빌드·타입체크·Storybook 확인으로 검증한다.
- 완료한 것(이전 인수인계 이후):
  - [x] Card(`@acme/ui/card`): 크기 5단계(padding 12/16/20/24/32), 슬롯 image·top·title·action·description·children·footer, `href`면 카드 전체 링크, `onClick`이면 카드 위 투명 버튼(이름=제목, 설명=aria-describedby)
  - [x] List·DataCell 샘플 스토리의 흰 카드를 Card로 교체(제목 18px·간격 16으로 Figma 샘플과 조금 달라짐, 주석에 기록)
  - [x] Accordion(`@acme/ui/accordion`): `type="single"`(기본, 토글형: 하나만 열림, 다시 누르면 닫힘)·`"multiple"`, large/medium, 제어/비제어, 화살표 180도 회전, 0.2초 높이 애니메이션, disabled, `headingAs`
  - [x] 커밋 전 검토 스킬: Opus 에이전트 1개가 4관점(재사용, 단순화, 효율, 수정 깊이)을 한 번에
- 진행 중인 것:
  - [ ] 없음

## 3. 다음에 할 일 (우선순위 순)
1. 마지막 푸시의 CI 결과를 확인한다(`gh run list --limit 3`).
2. 다음 구현 대상을 사용자에게 정해 받는다. 새 컴포넌트라면 Figma 노드 링크도 받는다.
3. (후보) 아직 없는 컴포넌트: status bar, top app bar, Tab(List·Table 샘플에서 빠진 상단). PDS 범위인지 확인.
4. (후보) Figma 아이콘 에셋(정렬 화살표, 필터, check_circle, 인증, arrow-top 등)을 받을지 결정. 지금은 임시로 그린 아이콘.
5. (후보) Accordion 화살표 색(icon-gray vs icon-gray-light) 디자이너 확인. 이전부터 남은 것: Select 드롭다운이 `overflow` 부모 안에서 잘리는 문제, TextFieldSelect '직접입력'·Select 다중 선택, `apps/web` 페이지에서 컴포넌트 사용.

## 4. 결정 사항과 이유
| 결정 | 이유 | 버린 대안 |
|---|---|---|
| 커밋 전 검토는 Opus 에이전트 1개 | 사용자 지정. 1개로 줄여 토큰을 아끼고 품질은 Opus로 보완(Sonnet 1개 시험 때 약 6만 토큰, 4개 방식 약 25만) | Sonnet 4개, Sonnet 1개 |
| Figma 확인은 figma-inspector(Sonnet), 필요한 항목만, 비교는 코드 값으로, 같은 에이전트에 이어서 | 토큰 절약(Card 약 12.8만, Accordion 약 11만, 이전엔 25만~40만) | 스크린샷 대조, 장문 보고 |
| Card는 슬롯 방식, onClick은 투명 버튼 겹치기 | 사용자 선택. button 안에는 제목·문단 같은 블록 요소를 넣을 수 없음 | 컨테이너만, 카드 전체 button |
| Accordion 토글형은 다시 누르면 닫힘, 회전 화살표, 애니메이션, 열린 헤더도 hover, disabled 추가 | 사용자 선택 | 항상 하나 열림, 아이콘 교체, 즉시 전환 |
| Accordion 닫힌 본문은 `invisible` + `grid-rows-[0fr]` | 애니메이션을 유지하면서 포커스·스크린리더에서 빠지게(`hidden`은 애니메이션 불가, `inert`는 React 18/19 타입 차이) | `hidden`, `inert` |
| 이전 결정(DataCell은 dl, Table 선은 셀마다, Badge 하나에 라벨·알림 등) | `archive/2026-11-12-02.md` 4번 참고 | |

## 5. 막힌 점 / 미해결 이슈
- 문제: Figma 아이콘 SVG path를 받지 못한다(만료형 에셋 URL만 옴). 에셋 다운로드 허락 또는 아이콘 세트가 필요하다.
- 문제: Figma 제목 크기 이름이 theme.css와 한 단계 어긋난다(Figma heading/small 18 = 우리 `text-heading-xsmall`). 값 기준으로 대응 중. Figma 변수 모드 확인 필요.
- 문제: Select 드롭다운이 `overflow` 부모 안에서 잘릴 수 있다(이전부터). 위치 계산 방식은 사용자 결정 필요.

## 6. 주의사항
- 건드리면 안 되는 파일·설정:
  - `packages/ui/package.json`의 `exports`와 `tsup.config.ts`의 entry: 새 컴포넌트는 둘 다에 추가한다.
  - 공용 조각(`overlay.tsx`, `sheet-layout.tsx`, `select-popup.tsx`, `field-input.tsx`, `field-message.tsx`, `date-utils.ts`, `icon-paths.ts`, `email-autocomplete.tsx`, `story-parts.tsx`)과 다른 컴포넌트가 쓰는 컴포넌트(Badge는 List·Avatar가, ButtonIcon은 TagList가, Card는 List·DataCell 샘플이 씀)를 고치면 관련 스토리를 모두 확인한다.
  - `.claude/launch.json`의 `--no-open`.
- 알려진 함정:
  - 훅을 쓰는 공개 컴포넌트는 맨 위에 `"use client";`.
  - `tailwind-merge`가 없어 같은 속성 클래스를 함께 두면 어느 쪽이 적용될지 보장되지 않는다. 방향별 색(`border-r-*`)처럼 겹치지 않게 쓴다.
  - dts 빌드 lib가 낮아 `Array.prototype.includes`를 쓰면 `pnpm build`가 실패한다(`some` 사용). `tsc --noEmit`은 통과하므로 빌드까지 돌린다.
  - Storybook 확인은 6007 포트로 따로 띄운다(6006은 사용자가 씀). 강제 종료 뒤 `apps/docs/node_modules/.cache/storybook/.../dev-server/` 캐시 파일이 깨지면 그 파일만 지운다.
  - 화면 확인은 ego lite, 숫자 측정 우선(스크린샷은 꼭 필요할 때만).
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
- `packages/ui/src/card.tsx`, `accordion.tsx` — 이번에 추가
- `packages/tokens/theme.css` — 디자인 토큰
- `.claude/agents/figma-inspector.md` — Figma 확인 에이전트(Sonnet)
- `.claude/skills/pre-commit-simplify/SKILL.md` — 커밋 전 검토 스킬(Opus 에이전트 1개)
- `.github/workflows/ci.yml` — CI(lint, build)
- 관련 링크: Figma `PDS_v2`(파일 주소는 별도 관리). 이번 노드: Card `11431:48821`, Accordion `11389:85318`. 이전 노드는 `archive/2026-11-12-02.md`, `archive/2026-11-12-01.md` 참고

## 9. 새 세션 시작 지시문
> docs/handoff/CURRENT.md를 읽고, "3. 다음에 할 일"의 1번부터 이어서 진행해줘. 시작 전에 이해한 현재 상태를 짧게 요약해서 확인받아.
