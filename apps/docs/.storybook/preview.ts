import type { Preview } from "@storybook/react";
import "./preview.css";

// 왼쪽 메뉴는 역할별 그룹(스토리 title의 첫 단계) 순서로 둔다. 그룹 안은 알파벳순.
// Actions: 누르면 바로 동작 / Inputs: 값을 입력 / Selection: 선택지 중에서 고름
// Navigation: 화면이나 구역 사이를 오감(탭 포함) / Data Display: 정보를 보여 줌
// Feedback: 상태와 결과를 알림 / Overlay: 화면 위에 덮어 띄움(알럿 포함) / Samples: Figma 샘플 화면
const preview: Preview = {
  parameters: {
    options: {
      storySort: {
        method: "alphabetical",
        order: [
          "Actions",
          "Inputs",
          "Selection",
          "Navigation",
          "Data Display",
          "Feedback",
          "Overlay",
          "Samples",
        ],
      },
    },
  },
};

export default preview;
