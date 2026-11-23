import type { Preview } from "@storybook/react-vite";
import * as icons from "@acme/icons";
import type { IconData } from "@acme/icons";
import "swiper/css";
import "./preview.css";

// 소스 보기(Show code)는 렌더된 요소를 JSX로 다시 쓰므로 `<Icon icon={search} />`의 변수 이름이 사라지고
// 아이콘 데이터 객체가 통째로 펼쳐진다. path(d)로 @acme/icons의 이름을 찾아 `icon={search}`로 되돌린다.
const iconNames = new Map<string, string>();
for (const [name, data] of Object.entries(icons)) {
  if (Array.isArray(data)) continue; // iconSizes
  for (const shape of Object.values(data as IconData)) {
    for (const path of shape.paths) iconNames.set(path.d, name);
  }
}

function nameIconData(code: string): string {
  const marker = "icon={";
  let out = "";
  let i = 0;
  for (let at = code.indexOf(marker); at >= 0; at = code.indexOf(marker, i)) {
    const start = at + marker.length - 1;
    // 객체 리터럴(`icon={{`)만 바꾼다. Toast의 `icon={<Icon ... />}` 같은 요소는 그대로 두고 안쪽을 계속 찾는다.
    if (code[start + 1] !== "{") {
      out += code.slice(i, start + 1);
      i = start + 1;
      continue;
    }
    let depth = 0;
    let end = start;
    for (; end < code.length; end++) {
      if (code[end] === "{") depth++;
      else if (code[end] === "}" && --depth === 0) break;
    }
    const block = code.slice(start, end + 1);
    // 이름 붙은 캡처 그룹은 docs tsconfig 대상(ES2018 이전)에서 타입 오류라 번호 그룹을 쓴다.
    // eslint-disable-next-line prefer-named-capture-group -- 위 설명 참고
    const d = /\bd: ['"]([^'"]+)['"]/.exec(block)?.[1];
    const name = d ? iconNames.get(d) : undefined;
    out += code.slice(i, start) + (name ? `{${name}}` : block);
    i = end + 1;
  }
  return out + code.slice(i);
}

// 왼쪽 메뉴는 역할별 그룹(스토리 title의 첫 단계) 순서로 둔다. 그룹 안은 알파벳순.
// Actions: 누르면 바로 동작 / Inputs: 값을 입력 / Selection: 선택지 중에서 고름
// Navigation: 화면이나 구역 사이를 오감(탭 포함) / Data Display: 정보를 보여 줌
// Feedback: 상태와 결과를 알림 / Overlay: 화면 위에 덮어 띄움(알럿 포함) / Samples: Figma 샘플 화면
const preview: Preview = {
  // 모든 컴포넌트에 Docs 페이지를 만든다(Storybook 8의 main.js `docs.autodocs: true`를 옮김).
  tags: ["autodocs"],
  // 툴바의 테마 전환. html의 data-theme를 바꿔 토큰의 light-dark() 값을 고른다(theme.css의 color-scheme 규칙).
  // "system"이면 data-theme를 지워 OS 설정을 따른다.
  globalTypes: {
    theme: {
      description: "색 모드",
      defaultValue: "light",
      toolbar: {
        title: "Theme",
        icon: "mirror",
        items: [
          { value: "light", title: "Light", icon: "sun" },
          { value: "dark", title: "Dark", icon: "moon" },
          { value: "system", title: "System(OS 설정)", icon: "browser" },
        ],
        dynamicTitle: true,
      },
    },
  },
  decorators: [
    (Story, context) => {
      const theme = context.globals.theme as string;
      const root = document.documentElement;
      if (theme === "light" || theme === "dark") root.dataset.theme = theme;
      else delete root.dataset.theme;
      return Story();
    },
  ],
  parameters: {
    docs: {
      source: { transform: nameIconData },
    },
    options: {
      storySort: {
        method: "alphabetical",
        order: [
          "Actions",
          "Inputs",
          "Selection",
          "Navigation",
          "Data Display",
          "Feedback",
          "Overlay",
          "Samples",
        ],
      },
    },
  },
};

export default preview;
