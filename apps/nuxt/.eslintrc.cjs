const { resolve } = require("node:path");

// app/ 코드는 Nuxt가 만든 앱용 tsconfig(.nuxt/tsconfig.app.json)에 들어 있다. 루트 tsconfig.json은 참조만 한다.
const project = resolve(__dirname, ".nuxt/tsconfig.app.json");

/** @type {import("eslint").Linter.Config} */
module.exports = {
  extends: ["@repo/eslint-config/vue.js"],
  parserOptions: { project },
  settings: { "import/resolver": { typescript: { project } } },
};
