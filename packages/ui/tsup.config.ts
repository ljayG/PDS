import { defineConfig } from "tsup";

export default defineConfig((options) => ({
  entryPoints: [
    "src/button.tsx",
    "src/button-text.tsx",
    "src/button-icon.tsx",
    "src/button-floating.tsx",
    "src/button-link.tsx",
    "src/button-group.tsx",
    "src/checkbox.tsx",
    "src/radio.tsx",
    "src/toggle.tsx",
    "src/text-field.tsx",
    "src/textarea.tsx",
    "src/modal.tsx",
    "src/bottom-sheet.tsx",
    "src/select.tsx",
    "src/text-field-select.tsx",
    "src/text-field-multi.tsx",
    "src/calendar.tsx",
    "src/date-picker.tsx",
    "src/search-bar.tsx",
  ],
  format: ["cjs", "esm"],
  dts: true,
  external: ["react"],
  ...options,
}));
