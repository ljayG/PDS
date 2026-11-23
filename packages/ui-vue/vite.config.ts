import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vite";

// 진입점(공개 컴포넌트)마다 dist/<name>.js를 만든다. 새 컴포넌트는 여기와 package.json exports 둘 다에 넣는다.
// 스타일은 Tailwind 클래스만 쓰므로 CSS 파일은 만들지 않는다(쓰는 쪽 CSS에서 @source로 src를 스캔).
export default defineConfig({
  plugins: [vue()],
  build: {
    lib: {
      entry: {
        button: "src/button.ts",
      },
      formats: ["es"],
    },
    rollupOptions: {
      external: ["vue"],
    },
  },
});
