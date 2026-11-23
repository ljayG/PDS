import type { Meta, StoryObj } from "@storybook/vue3-vite";
import { ButtonText } from "./button-text";
import type { ButtonTextSize, ButtonTextVariant } from "./button-text";

// React 스토리(packages/ui/src/button-text.stories.tsx)와 같은 구성이다.
const variants: ButtonTextVariant[] = ["primary", "secondary"];
const sizes: ButtonTextSize[] = ["large", "medium", "small"];

interface Args {
  variant?: ButtonTextVariant;
  size?: ButtonTextSize;
  disabled?: boolean;
}

const meta: Meta<Args> = {
  title: "Actions/Button/Text",
  component: ButtonText,
  args: {
    variant: "primary",
    size: "large",
    disabled: false,
  },
  argTypes: {
    variant: { control: { type: "radio" }, options: variants },
    size: { control: { type: "radio" }, options: sizes },
    disabled: { control: { type: "boolean" } },
  },
  render: (args) => ({
    components: { ButtonText },
    setup: () => ({ args }),
    template: '<ButtonText v-bind="args">버튼</ButtonText>',
  }),
};

export default meta;

type Story = StoryObj<Args>;

export const Primary: Story = {};

export const Secondary: Story = { args: { variant: "secondary" } };

export const Disabled: Story = { args: { disabled: true } };

// Figma의 Type x Size 매트릭스(default / disabled)와 비교하기 위한 전체 보기
export const Matrix: Story = {
  render: () => ({
    components: { ButtonText },
    setup: () => ({ variants, sizes }),
    template: `
      <div class="flex flex-col gap-4">
        <template v-for="disabled in [false, true]" :key="String(disabled)">
          <div v-for="variant in variants" :key="variant + disabled" class="flex items-center gap-6">
            <ButtonText v-for="size in sizes" :key="size" :disabled="disabled" :size="size" :variant="variant">
              버튼
            </ButtonText>
          </div>
        </template>
      </div>
    `,
  }),
};
