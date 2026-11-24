export type SearchBarSize = "xlarge" | "large" | "medium" | "small";
/** `line`은 흰 배경 + 테두리, `fill`은 평소 회색 배경에 테두리가 없는 박스(포커스·오류는 line과 같다). */
export type SearchBarAppearance = "line" | "fill";

export { default as SearchBar } from "./search-bar.vue";
