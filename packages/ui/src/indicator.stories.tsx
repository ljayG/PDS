import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { IndicatorDot, IndicatorNumber } from "./indicator";

const meta: Meta<typeof IndicatorDot> = {
  title: "Navigation/Indicator",
  component: IndicatorDot,
  args: { count: 5, current: 1 },
  argTypes: {
    count: { control: { type: "range", min: 2, max: 8, step: 1 } },
    current: { control: { type: "range", min: 1, max: 8, step: 1 } },
  },
};

export default meta;

type Story = StoryObj<typeof IndicatorDot>;

export const Dot: Story = {};

// Figma indicator__dot Active 1~5.
export const DotActive: Story = {
  render: () => (
    <div className="flex flex-col items-start gap-4">
      {[1, 2, 3, 4, 5].map((current) => (
        <IndicatorDot count={5} current={current} key={current} />
      ))}
    </div>
  ),
};

// onSelect를 주면 점이 버튼이 된다.
export const DotSelectable: Story = {
  render: function Render() {
    const [current, setCurrent] = useState(1);
    return <IndicatorDot count={5} current={current} onSelect={setCurrent} />;
  },
};

// Figma indicator__number "1 / 8".
export const NumberType: Story = {
  name: "Number",
  render: () => (
    <div className="flex items-center gap-4">
      <IndicatorNumber count={8} current={1} />
      <IndicatorNumber count={12} current={10} />
    </div>
  ),
};
