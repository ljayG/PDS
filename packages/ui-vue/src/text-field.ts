import type { FieldSize } from "./field";

export type TextFieldSize = FieldSize;
export type TextFieldAlign = "left" | "right";
/** `stacked`는 라벨이 박스 위, `row`는 박스 안 왼쪽, `full`은 박스 안에서 값 위(두 줄). */
export type TextFieldLayout = "stacked" | "row" | "full";
export type TextFieldAppearance = "line" | "fill";

export { default as TextField } from "./text-field.vue";
