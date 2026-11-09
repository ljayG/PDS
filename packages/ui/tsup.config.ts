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
  ],
  format: ["cjs", "esm"],
  dts: true,
  external: ["react"],
  ...options,
}));
