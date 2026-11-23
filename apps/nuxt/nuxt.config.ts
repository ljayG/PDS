import tailwindcss from "@tailwindcss/vite";

// Nuxt 샘플 앱. Tailwind v4는 Vite 플러그인으로 붙이고, 토큰은 main.css에서 @acme/tokens를 가져온다.
export default defineNuxtConfig({
  compatibilityDate: "2026-11-23",
  css: ["~/assets/css/main.css"],
  vite: {
    plugins: [tailwindcss()],
  },
});
