import type { Meta, StoryObj } from "@storybook/vue3-vite";
import { ChipAction } from "./chip-action";
import type { ChipActionSize } from "./chip-action";

// React 스토리(packages/ui/src/chip-action.stories.tsx)와 같은 구성이다.
const sizes: ChipActionSize[] = ["medium", "small"];

interface Args {
  size?: ChipActionSize;
  disabled?: boolean;
}

const meta: Meta<Args> = {
  title: "Actions/ChipAction",
  component: ChipAction,
  args: { size: "medium", disabled: false },
  argTypes: {
    size: { control: { type: "radio" }, options: sizes },
    disabled: { control: { type: "boolean" } },
  },
  render: (args) => ({
    components: { ChipAction },
    setup: () => ({ args }),
    template: '<ChipAction v-bind="args">칩버튼</ChipAction>',
  }),
};

export default meta;

type Story = StoryObj<Args>;

export const Default: Story = {};

export const Disabled: Story = { args: { disabled: true } };

// Figma 샘플(11364:52570): 기간 설정 입력 아래 균등 분할
export const Sample: Story = {
  render: () => ({
    components: { ChipAction },
    setup: () => ({ sizes, labels: ["24개월", "60개월", "120개월", "240개월"] }),
    template: `
      <div class="flex w-87.5 flex-col gap-6">
        <div v-for="size in sizes" :key="size" class="flex gap-2">
          <ChipAction v-for="label in labels" :key="label" class="flex-1" :size="size">{{ label }}</ChipAction>
        </div>
      </div>
    `,
  }),
};
