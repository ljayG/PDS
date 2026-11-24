export type ChipSize = "large" | "medium" | "small";
/** single 칩의 선택 표시. `border`는 검정 테두리와 글자색, `check`는 multi처럼 체크와 보라색 배경. */
export type ChipIndicator = "border" | "check";
export type ChipCardLayout = "grid" | "list";
/** single은 하나만 선택(라디오, v-model은 string), multi는 여러 개 선택(체크박스, v-model은 string[]). */
export type ChipGroupType = "single" | "multi";

export { default as ChipGroup } from "./chip-group.vue";
export { default as Chip } from "./chip.vue";
export { default as ChipCard } from "./chip-card.vue";
