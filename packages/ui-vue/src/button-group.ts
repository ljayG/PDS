export type ButtonGroupAlign = "horizontal" | "vertical";
/**
 * equal: 버튼들이 같은 크기로 나눠 갖는다 (Figma equal-duo, equal-trio).
 * split: 첫 요소는 내용 크기, 나머지는 남은 폭을 채운다 (Figma split-duo, with icon).
 * dismiss: 다시 보지 않기 같은 닫기 선택과 버튼을 함께 둔다 (Figma dismiss).
 *   가로는 첫 요소(체크박스)가 왼쪽, 뒤의 버튼들은 내용 크기로 오른쪽에 붙는다.
 *   세로는 첫 요소(버튼)가 전체 폭이고 뒤의 요소(텍스트 버튼)는 가운데에 내용 크기로 둔다.
 */
export type ButtonGroupType = "equal" | "split" | "dismiss";

export { default as ButtonGroup } from "./button-group.vue";
