const { resolve } = require("node:path");

const project = resolve(process.cwd(), "tsconfig.json");

/*
 * Vue 패키지·앱용 설정. react.js와 같은 Vercel 스타일 가이드(browser, typescript)에
 * eslint-plugin-vue 권장 규칙을 더한다. .vue 파일은 vue-eslint-parser가 읽고 <script>는 TS 파서에 넘긴다.
 */

module.exports = {
  extends: [
    ...["@vercel/style-guide/eslint/browser", "@vercel/style-guide/eslint/typescript"].map(
      require.resolve,
    ),
    "plugin:vue/vue3-recommended",
  ],
  parserOptions: {
    parser: "@typescript-eslint/parser",
    project,
    extraFileExtensions: [".vue"],
  },
  plugins: ["only-warn"],
  settings: {
    "import/resolver": {
      typescript: {
        project,
      },
    },
  },
  // vite.config.ts는 Vue 패키지 tsconfig에서 뺐다(@vitejs/plugin-vue 6의 타입이 TS 5.5에서 읽히지 않음).
  // 타입 기반 규칙을 돌릴 수 없어 lint에서도 뺀다.
  ignorePatterns: ["node_modules/", "dist/", ".eslintrc.cjs", "**/*.css", "vite.config.ts"],
  rules: {
    "import/no-default-export": "off",
    // 파일 이름을 React(@acme/ui)와 같게 둔다(button.vue). 쓰는 쪽은 진입점의 이름 있는 export(Button)로 부른다.
    "vue/multi-word-component-names": "off",
    // 템플릿 줄바꿈과 들여쓰기는 Prettier가 정한다. 권장 규칙 중 Prettier 출력과 부딪히는 것을 끈다.
    "vue/html-closing-bracket-newline": "off",
    "vue/html-indent": "off",
    "vue/html-self-closing": "off",
    "vue/max-attributes-per-line": "off",
  },
};
