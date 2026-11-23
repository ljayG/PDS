import { dirname, join } from "node:path";

// require.resolve는 Storybook 8 공식 템플릿 방식이다. Storybook이 이 파일을 CJS로 바꿔 불러오므로 동작한다
// (import.meta.url로 바꾸면 그 변환에서 값이 비어 깨질 수 있다).

function getAbsolutePath(value) {
  return dirname(require.resolve(join(value, "package.json")));
}

const config = {
  stories: [
    // 컴포넌트 스토리는 packages/ui 안에서 컴포넌트와 같은 폴더에 둔다
    "../../../packages/ui/src/**/*.stories.@(ts|tsx)",
    "../stories/*.stories.tsx",
    "../stories/**/*.stories.tsx",
  ],
  addons: [
    getAbsolutePath("@storybook/addon-links"),
    getAbsolutePath("@storybook/addon-essentials"),
  ],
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

  docs: {
    autodocs: true,
  },
};

export default config;
