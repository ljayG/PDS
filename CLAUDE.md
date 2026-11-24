# PDS 모노레포

디자인 시스템(`@acme/ui`)과 이를 사용하는 Next.js 앱, Storybook 문서를 담은 Turborepo + pnpm 모노레포. TypeScript 기반, Vercel 배포, 개인 GitHub(`origin`, Private) 사용.

## 폴더 구조

| 경로 | 패키지명 | 역할 |
| --- | --- | --- |
| `apps/web` | `web` | Next.js 15 (App Router) + React 19 + Tailwind v4 앱. Vercel 배포 대상 |
| `apps/docs` | `docs` | Storybook 8 (react-vite, React 18). UI 컴포넌트 문서 |
| `apps/docs-vue` | `docs-vue` | Storybook 10 (vue3-vite). Vue 컴포넌트 문서. 6007 포트 |
| `apps/nuxt` | `web-nuxt` | Nuxt 4 + Vue 3.5 + Tailwind v4 샘플 앱. 3001 포트. 패키지 이름이 `nuxt`이면 의존성 `nuxt`와 충돌해 `web-nuxt`로 둔다 |
| `packages/ui` | `@acme/ui` | 공유 컴포넌트. tsup으로 빌드(`dist`), `exports`에 등록한 컴포넌트만 import 가능 |
| `packages/ui-vue` | `@acme/ui-vue` | `@acme/ui`를 Vue로 옮긴 컴포넌트. Vite 라이브러리 모드로 빌드(`dist`), `exports`의 `types`는 `src`의 `.ts` 진입점을 가리킨다 |
| `packages/icons` | `@acme/icons` | 아이콘 데이터(path, viewBox). 프레임워크 무관, React/Vue 공유. 빌드 없이 TS 원본을 내보낸다. React에서는 `@acme/ui/icon`의 `Icon`으로 그린다 |
| `packages/tokens` | `@acme/tokens` | 디자인 토큰(`theme.css`, Tailwind v4 `@theme`)과 폰트(`fonts.css`, Pretendard). 프레임워크 무관, React/Vue 공유 |
| `packages/typescript-config` | `@repo/typescript-config` | 공유 tsconfig (`base`, `react-app`, `react-library`) |
| `packages/eslint-config` | `@repo/eslint-config` | 공유 ESLint 설정 (`library`, `react`, `storybook`) |
| `.changeset` | - | 버전/릴리스 관리 (Changesets) |

- UI 패키지명은 `@acme/ui`, 설정 패키지는 `@repo/*`로 스코프가 다르다. 혼동하지 않는다.
- 새 컴포넌트는 `packages/ui/package.json`의 `exports`에 항목을 추가해야 `@acme/ui/<name>`으로 쓸 수 있다.
- Vue 컴포넌트는 `packages/ui-vue/src`에 `<name>.vue`(컴포넌트)와 `<name>.ts`(진입점: 타입과 `export { default as <Name> }`)를 둔다. 타입을 `.ts`에 두는 것은 ESLint 타입 검사가 `.vue` 안의 타입을 읽지 못하기 때문이다. 새 컴포넌트는 `package.json`의 `exports`와 `vite.config.ts`의 `build.lib.entry` 둘 다에 넣는다.
  - API 규칙: 값 바꾸기는 `v-model`(`modelValue`), `ReactNode` props는 slot(kebab-case, 예: `left-icon`), `className`은 Vue 속성 상속(`class`), portal은 `Teleport`, `useId`는 Vue 3.5의 `useId`.
  - 입력 컴포넌트(Checkbox, Radio, Toggle 등)는 `inheritAttrs: false`로 두고 `$attrs.class`와 `$attrs.style`은 바깥 요소에, 나머지(`name`, `aria-*`, 리스너)는 `inputAttrs($attrs)`(`input-attrs.ts`)로 input에 붙인다. `useAttrs()`는 반응형이 아니라 computed로 감싸지 않는다.
  - 입력 컴포넌트는 `defineExpose({ focus })`로 포커스만 연다. input 요소는 내보내지 않는다(DOM을 직접 바꾸면 `v-model` 값과 어긋나고, 묶음 컴포넌트는 포커스 자리를 컴포넌트가 정해야 한다). 바깥 요소가 곧 포커스 대상인 버튼 계열은 노출하지 않는다(부모가 `$el.focus()`). Vue는 `$el` 접근을 막지 못하므로 공식 경로가 `focus()`라는 약속이다.
  - 묶음 컴포넌트(React Context를 쓰는 ChipGroup 등)는 React처럼 자식으로 구성하고 상태는 provide/inject로 나눈다. 주입 키와 `use<Name>()`은 내부 조각(`chip-context.ts`)에 두고, 값은 getter로 넘겨 반응형을 유지한다. 포커스는 묶음만 `focus()`로 열어 선택된 항목(없으면 첫 활성 항목)으로 옮기고 자식은 노출하지 않는다.
  - `vite.config.ts`는 tsconfig에서 뺀다. `@vitejs/plugin-vue` 6의 타입 파일이 TypeScript 5.5에서 문법 오류로 읽힌다.
- 훅(`useState`, `useEffect`, `useRef`, `useId` 등)을 쓰는 공개 컴포넌트는 파일 맨 위에 `"use client";`를 둔다. 없으면 `apps/web`의 서버 컴포넌트에서 import할 때 빌드가 실패한다. tsup이 진입점 dist에 지시어를 유지한다. 내부 조각(`overlay.tsx` 등)은 진입점을 통해서만 쓰이므로 필요 없다. 자기는 훅이 없어도 훅을 쓰는 다른 진입점(예: Pagination이 Select)을 import하면 지시어를 둔다. tsup이 그 진입점을 청크로 나누면서 청크에는 지시어가 남지 않기 때문이다.
- `apps/web`은 `@acme/ui`와 `@acme/icons`를 `transpilePackages`로 사용하고(`@acme/ui` dist가 TS 원본인 `@acme/icons`를 import하므로 둘 다 필요), `apps/docs`는 React 18, `apps/web`은 React 19다. `@acme/ui`는 `react`를 peerDependency(`^18 || ^19`)로만 둔다. 그 안에서 `JSX.Element` 같은 React 18 전역 타입 대신 `React.JSX.Element`를 쓴다.

## 명령어

루트에서 실행한다. 패키지 매니저는 pnpm(`packageManager: pnpm@9.9.0`).

```bash
pnpm install
pnpm dev                              # turbo: web(3000) + docs(6006) + ui watch + web-nuxt(3001) + docs-vue(6007) + ui-vue watch
pnpm build                            # 전체 빌드
pnpm lint                             # 전체 린트
pnpm format                           # Prettier 포맷(ts, tsx, vue). CI는 pnpm format:check로 검사
pnpm turbo run build --filter=web     # web과 의존 패키지(ui)만 빌드
pnpm --filter docs dev                # React Storybook만 실행(6006)
pnpm --filter docs-vue dev            # Vue Storybook만 실행(6007)
pnpm --filter web-nuxt dev            # Nuxt 앱만 실행(3001)
pnpm changeset                        # 변경 이력 추가
```

- `apps/web` 단독으로 `next dev`/`next build`를 돌리려면 `@acme/ui`가 먼저 빌드되어 있어야 한다(`dist` 참조). turbo 경유 시에는 `^build`로 자동 처리된다.
- 타입체크는 각 패키지에서 `npx tsc --noEmit`(Vue 패키지는 `npx vue-tsc --noEmit`). 생성되는 `*.tsbuildinfo`는 커밋하지 않는다.
- `apps/nuxt`의 `.nuxt/`(타입, tsconfig)는 `pnpm install`의 `postinstall`(`nuxt prepare`)이 만든다. `apps/nuxt/tsconfig.json`과 `apps/nuxt/.eslintrc.cjs`가 이것을 참조한다.

## 환경

- 로컬은 Windows + MSYS2 bash. CI는 Linux 컨테이너다. 경로는 슬래시(`/`)로 쓰고, 파일명 대소문자를 정확히 맞춘다(Windows는 구분하지 않지만 Linux는 구분).
- `clean` 스크립트가 `rm -rf`를 쓰므로 bash 셸에서 실행한다.
- 저장소는 GitHub(`origin`, Private)다. CI는 `.github/workflows/ci.yml`(GitHub Actions)이며 PR과 `main` 푸시에서 `lint`, `build`를 실행한다.
- Node는 `.nvmrc`(26 LTS) 기준이다.
- `packageManager`는 pnpm 9.9.0이고 락파일은 v9 형식이다. CI(`pnpm/action-setup`)와 Vercel도 이 버전을 따른다.
- 확인한 Storybook Vercel 프로젝트(`pds-docs-beta`)의 Root Directory는 `apps/docs`이고, Output Directory는 `storybook-static`이다. 루트 밖 소스(`packages/*`) 포함 옵션을 켠다. 다른 Vercel 프로젝트의 설정은 별도로 확인한다.

## Figma 규칙 (`claude_ai_Figma` MCP)

- 구현 전에 반드시 `get_design_context`, `get_screenshot`, `get_variable_defs`를 먼저 호출한다. 파일 작업 전에는 `create_session`이 필요하다.
- 색상/간격/폰트는 토큰으로 만들고 하드코딩하지 않는다.
- 컴포넌트는 `packages/ui`에 두고, 스토리는 같은 폴더에 `*.stories.tsx`로 작성한다.
  - Storybook(`apps/docs/.storybook/main.js`)은 `packages/ui/src/**/*.stories.@(ts|tsx)`와 `apps/docs/stories`를 읽는다. 컴포넌트 스토리는 `packages/ui/src`에 두고(`button.stories.tsx` 이동 완료), `apps/docs/stories`는 컴포넌트와 무관한 문서용이다. `@acme/ui`는 타입 때문에 `@storybook/react`를 devDependency로 가진다. `tsup`은 `exports`에 등록한 진입점만 빌드하므로 스토리는 `dist`에 포함되지 않는다.
- 구현 후 Figma 스크린샷과 결과물을 비교해 차이점을 보고한다.

## 스타일링 (Tailwind CSS v4)

- Tailwind v4 CSS 중심 설정을 사용한다. `tailwind.config.js`를 새로 만들지 않는다.
- 디자인 토큰은 `packages/tokens/theme.css`의 `@theme`에 정의한다. 앱은 `globals.css`에서 `@import "@acme/tokens/theme.css"`(와 `fonts.css`)로 가져온다. 색상/간격/폰트를 클래스에 임의값(예: `bg-[#2a8af6]`)으로 하드코딩하지 않는다.
- Storybook(`apps/docs`, `apps/docs-vue`)도 `.storybook/preview.css`에서 같은 토큰과 폰트를 가져오고, `viteFinal`에 `@tailwindcss/vite`를 등록해 Tailwind v4를 쓴다. Nuxt 앱은 `nuxt.config.ts`의 `vite.plugins`에 등록하고 `app/assets/css/main.css`에서 토큰을 가져온다.
- 토큰은 Figma `PDS_v2`의 변수 기준이다. 색상, 글자 크기, radius, 그리드(`--grid-*`)는 토큰으로 정의하고, 간격은 Tailwind 기본값을 쓴다(Figma 값 -> 클래스 대응표는 `theme.css` 주석). 브레이크포인트는 Figma 디자인 스타일 값(360, 768, 1024, 1280, 1440)을 `theme.css`에 정의하고 이름은 Tailwind 것(`sm`~`2xl`)을 그대로 쓴다.
- radius는 Figma 이름을 유지해 `rounded-small`(8px)과 Tailwind `rounded-sm`(4px)이 다르다. 혼동에 주의한다.
- 다른 패키지의 컴포넌트를 쓰는 CSS에는 `@source` 경로를 명시한다(`globals.css`에 `packages/ui/src` 지정됨).
- 컴포넌트의 `className`은 여백, 정렬 같은 레이아웃용이다. 크기와 색은 `size`, `variant` 같은 props로 바꾼다. 클래스 충돌을 정리하지 않으므로(`tailwind-merge` 없음) `className`으로 같은 속성(높이, radius, 색 등)을 덮어쓸 수 없다.
- 포커스 스타일은 Figma에 정의가 없어서 브라우저 기본 포커스 링을 그대로 쓴다(컴포넌트에 `focus-visible` 스타일을 따로 넣지 않는다). 디자인이 정해지면 토큰으로 추가한다.
- Figma의 `get_design_context` 결과(React+Tailwind)는 출발점일 뿐이며, 프로젝트 토큰과 컴포넌트 구조에 맞게 변환한다.

## 인수인계 규칙

- 세션 시작 시 `docs/handoff/CURRENT.md`를 읽고 현재 상태를 요약해 확인받는다.
- `CURRENT.md`는 사용자가 요청할 때만 `docs/handoff/TEMPLATE.md` 양식에 맞춰 갱신한다. 작업을 마쳤다고 먼저 갱신하거나 갱신을 제안하지 않는다.
- 갱신 전 이전 `CURRENT.md`는 `docs/handoff/archive/`에 날짜를 붙여 보관한다.
- 접속 정보, 토큰, 고객사 내부 정보는 적지 않는다.
- 확인·보관·작성의 상세 절차는 `handoff` 스킬(`.claude/skills/handoff/SKILL.md`)을 따른다.
