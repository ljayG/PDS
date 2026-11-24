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
        "button-text": "src/button-text.ts",
        "button-icon": "src/button-icon.ts",
        "button-floating": "src/button-floating.ts",
        "button-link": "src/button-link.ts",
        "button-group": "src/button-group.ts",
        icon: "src/icon.ts",
        badge: "src/badge.ts",
        tag: "src/tag.ts",
        "chip-action": "src/chip-action.ts",
        avatar: "src/avatar.ts",
        thumbnail: "src/thumbnail.ts",
        spinner: "src/spinner.ts",
        "progress-bar": "src/progress-bar.ts",
        indicator: "src/indicator.ts",
        checkbox: "src/checkbox.ts",
        radio: "src/radio.ts",
        toggle: "src/toggle.ts",
        "text-field": "src/text-field.ts",
        textarea: "src/textarea.ts",
        "text-field-multi": "src/text-field-multi.ts",
        "search-bar": "src/search-bar.ts",
        "segmented-control": "src/segmented-control.ts",
        chip: "src/chip.ts",
      },
      formats: ["es"],
    },
    rollupOptions: {
      // @acme/icons는 React(@acme/ui, tsup)처럼 번들에 넣지 않고 import로 남긴다(dependencies에 있다).
      external: ["vue", "@acme/icons"],
    },
  },
});
