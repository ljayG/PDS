// 진입점. React(@acme/ui/button)와 같이 이름 있는 export로 쓴다: import { Button } from "@acme/ui-vue/button"
// 타입은 .ts에 둔다. ESLint의 타입 검사는 .vue 파일 안의 타입을 읽지 못하기 때문이다(button.vue는 여기서 가져간다).
export type ButtonVariant = "primary" | "secondary" | "tertiary";
export type ButtonSize = "large" | "medium" | "small" | "xsmall";

export { default as Button } from "./button.vue";
