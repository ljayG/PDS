import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

// Storybook 10은 ESM 전용이라 이 파일을 ESM 그대로 불러온다. require 대신 import.meta.resolve를 쓴다(공식 템플릿 방식).

function getAbsolutePath(value) {
  return dirname(fileURLToPath(import.meta.resolve(`${value}/package.json`)));
}

const config = {
  stories: [
    // 컴포넌트 스토리는 packages/ui 안에서 컴포넌트와 같은 폴더에 둔다
    "../../../packages/ui/src/**/*.stories.@(ts|tsx)",
    "../stories/*.stories.tsx",
    "../stories/**/*.stories.tsx",
  ],
  // controls, actions, toolbars 등은 Storybook 9부터 코어에 들어 있다. docs만 따로 등록한다.
  addons: [getAbsolutePath("@storybook/addon-docs")],
  framework: {
    name: getAbsolutePath("@storybook/react-vite"),
    options: {},
  },

  core: {},

  async viteFinal(config) {
    // customize the Vite config here
    const { default: tailwindcss } = await import("@tailwindcss/vite");
    return {
      ...config,
      plugins: [...(config.plugins ?? []), tailwindcss()],
      define: { "process.env": {} },
    };
  },
};

export default config;
