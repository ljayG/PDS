import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { Button } from "./button";
import { ProgressBar, ProgressCircle } from "./progress-bar";

const meta: Meta<typeof ProgressBar> = {
  title: "Feedback/ProgressBar",
  component: ProgressBar,
  args: { value: 62.5, type: "large", "aria-label": "진행률" },
  argTypes: {
    type: { control: { type: "radio" }, options: ["large", "fill"] },
    value: { control: { type: "range", min: 0, max: 100, step: 1 } },
  },
  decorators: [
    (Story) => (
      <div className="w-87.5">
        <Story />
      </div>
    ),
  ],
};

export default meta;

type Story = StoryObj<typeof ProgressBar>;

export const Default: Story = {};

export const Fill: Story = { args: { type: "fill" } };

// Figma 원형(circular-determinate) 6단계.
export const Circle: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-6">
      {[0, 10, 30, 50, 80, 100].map((value) => (
        <ProgressCircle aria-label={`진행률 ${value}%`} key={value} value={value} />
      ))}
    </div>
  ),
};

// 값을 바꾸면 채움이 0.3초 동안 부드럽게 바뀐다.
export const Animated: Story = {
  render: function Render() {
    const [value, setValue] = useState(30);
    return (
      <div className="flex flex-col gap-6">
        <ProgressBar aria-label="진행률" value={value} />
        <ProgressBar aria-label="진행률" type="fill" value={value} />
        <ProgressCircle aria-label="진행률" value={value} />
        <div className="flex items-center gap-2">
          <Button
            onClick={() => {
              setValue((v) => Math.max(0, v - 20));
            }}
            size="small"
            variant="secondary"
          >
            -20
          </Button>
          <Button
            onClick={() => {
              setValue((v) => Math.min(100, v + 20));
            }}
            size="small"
            variant="secondary"
          >
            +20
          </Button>
          <span className="text-body-small text-text-subtle">{value}%</span>
        </div>
      </div>
    );
  },
};

// Figma 샘플 "페이지 안에서 로딩": 안내 글자 아래 폭 240 막대(Figma 안쪽 여백 좌우 24를 className으로), 간격 16.
export const InPage: Story = {
  render: () => (
    <div className="flex flex-col items-center gap-4">
      <p className="text-body-small text-text-basic" id="update-label">
        앱 업데이트 중입니다.
      </p>
      <div className="w-60 px-6 py-1">
        <ProgressBar aria-labelledby="update-label" value={62.5} />
      </div>
    </div>
  ),
};

// Figma 샘플 "상단에서 로딩": 화면 위 전체 폭의 fill 막대(Figma 위아래 여백 4를 className으로).
export const TopOfScreen: Story = {
  render: () => (
    <div className="w-97.5 border border-border-neutral-light">
      <ProgressBar aria-label="자산 연결 진행률" className="my-1" type="fill" value={20} />
      <p className="px-5 py-4 text-body-small text-text-basic">자산을 연결하고 있어요</p>
    </div>
  ),
  decorators: [(Story) => <Story />],
};
