/**
 * large: 높이 6, 양 끝이 둥근 막대. 페이지나 영역 안에서 쓴다.
 * fill: 높이 3, 채움 끝만 둥근 얇은 막대. 화면 상단에 전체 폭으로 붙여 쓴다.
 */
export type ProgressBarType = "large" | "fill";

export { default as ProgressBar } from "./progress-bar.vue";
export { default as ProgressCircle } from "./progress-circle.vue";
