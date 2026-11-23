import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

// apps/docs(React)의 main.js와 같은 구성이다. Storybook 10은 ESM 전용이라 import.meta.resolve를 쓴다.

function getAbsolutePath(value) {
  return dirname(fileURLToPath(import.meta.resolve(`${value}/package.json`)));
}

const config = {
  // 컴포넌트 스토리는 packages/ui-vue 안에서 컴포넌트와 같은 폴더에 둔다
  stories: ["../../../packages/ui-vue/src/**/*.stories.ts"],
  addons: [getAbsolutePath("@storybook/addon-docs")],
  framework: {
    name: getAbsolutePath("@storybook/vue3-vite"),
    options: {},
  },

  async viteFinal(config) {
    const { default: tailwindcss } = await import("@tailwindcss/vite");
    return {
      ...config,
      plugins: [...(config.plugins ?? []), tailwindcss()],
    };
  },
};

export default config;
