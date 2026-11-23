import type { Meta, StoryObj } from "@storybook/react";
import { Carousel } from "./carousel";

// 이미지 대신 색 상자. 높이는 Figma 샘플 200.
const colors = [
  "bg-surface-secondary-subtler",
  "bg-surface-info-subtler",
  "bg-surface-success-subtler",
  "bg-surface-warning-subtler",
  "bg-surface-danger-subtler",
];

const slide = (index: number, width = "w-full"): React.JSX.Element => (
  <div
    className={`flex h-50 items-center justify-center rounded-medium text-heading-xsmall font-semibold text-text-basic ${width} ${colors[index % colors.length]}`}
  >
    배너 {index + 1}
  </div>
);

const meta: Meta<typeof Carousel> = {
  title: "Navigation/Carousel",
  component: Carousel,
  args: { "aria-label": "이벤트 배너", indicator: "dot", arrows: false, autoplay: false, peek: false },
  argTypes: {
    indicator: { control: { type: "radio" }, options: ["dot", "number", "none"] },
  },
  render: (args) => (
    <Carousel {...args}>{[0, 1, 2, 3, 4].map((index) => slide(index))}</Carousel>
  ),
  // Story를 <Story />(컴포넌트)로 그리면 Storybook 10에서 Carousel만 "Rendered more hooks" 오류가 난다(원인 미확인).
  // 함수로 불러 같은 렌더 안에서 그린다.
  decorators: [
    (Story) => (
      <div className="w-87.5">
        {Story()}
      </div>
    ),
  ],
};

export default meta;

type Story = StoryObj<typeof Carousel>;

export const Default: Story = {};

// Figma 샘플 2·3: 이미지 오른쪽 아래에 숫자형.
export const NumberIndicator: Story = { args: { indicator: "number" } };

export const WithArrows: Story = { args: { arrows: true } };

// 3초마다 넘긴다. 재생·정지 버튼이 아래 줄에 생긴다.
export const Autoplay: Story = { args: { autoplay: 3000, arrows: true } };

// Figma 샘플 1: 폭 320 슬라이드, 간격 24, 다음 장이 오른쪽에 걸쳐 보인다(페이지 390, 좌우 여백 20).
export const Peek: Story = {
  args: { peek: true },
  render: (args) => (
    <Carousel {...args}>{[0, 1, 2, 3, 4].map((index) => slide(index, "w-80"))}</Carousel>
  ),
  decorators: [
    (Story) => (
      <div className="w-97.5 overflow-hidden px-5">
        {Story()}
      </div>
    ),
  ],
};
