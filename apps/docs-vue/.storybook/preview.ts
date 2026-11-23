import type { Preview } from "@storybook/vue3-vite";
import "./preview.css";

// apps/docs(React)의 preview.ts와 같은 테마 툴바와 메뉴 순서를 쓴다. 두 Storybook을 같은 모양으로 비교하기 위해서다.
const preview: Preview = {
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
    (story, context) => {
      const theme = context.globals.theme as string;
      const root = document.documentElement;
      if (theme === "light" || theme === "dark") root.dataset.theme = theme;
      else delete root.dataset.theme;
      return story();
    },
  ],
  parameters: {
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
