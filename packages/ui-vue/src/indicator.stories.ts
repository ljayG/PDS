import type { Meta, StoryObj } from "@storybook/vue3-vite";
import { ref } from "vue";
import { IndicatorDot, IndicatorNumber } from "./indicator";

// React 스토리(packages/ui/src/indicator.stories.tsx)와 같은 구성이다.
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
  render: () => ({
    components: { IndicatorDot },
    template: `
      <div class="flex flex-col items-start gap-4">
        <IndicatorDot v-for="current in [1, 2, 3, 4, 5]" :key="current" :count="5" :current="current" />
      </div>
    `,
  }),
};

// @select를 주면 점이 버튼이 된다.
export const DotSelectable: Story = {
  render: () => ({
    components: { IndicatorDot },
    setup: () => {
      const current = ref(1);
      const select = (position: number): void => {
        current.value = position;
      };
      return { current, select };
    },
    template: '<IndicatorDot :count="5" :current="current" @select="select" />',
  }),
};

// Figma indicator__number "1 / 8".
export const NumberType: Story = {
  name: "Number",
  render: () => ({
    components: { IndicatorNumber },
    template: `
      <div class="flex items-center gap-4">
        <IndicatorNumber :count="8" :current="1" />
        <IndicatorNumber :count="12" :current="10" />
      </div>
    `,
  }),
};
