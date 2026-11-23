import type { Meta, StoryObj } from "@storybook/vue3-vite";
import { Button } from "./button";
import type { ButtonSize, ButtonVariant } from "./button";

// React 스토리(packages/ui/src/button.stories.tsx)와 같은 구성이다. 두 Storybook을 나란히 놓고 비교한다.
const variants: ButtonVariant[] = ["primary", "secondary", "tertiary"];
const sizes: ButtonSize[] = ["large", "medium", "small", "xsmall"];

// disabled는 props가 아니라 button에 그대로 붙는 속성이라 args 타입에 함께 적는다.
interface Args {
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
}

const meta: Meta<Args> = {
  title: "Actions/Button/Filled",
  component: Button,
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
    components: { Button },
    setup: () => ({ args }),
    template: '<Button v-bind="args">버튼</Button>',
  }),
};

export default meta;

type Story = StoryObj<Args>;

export const Primary: Story = {};

export const Secondary: Story = { args: { variant: "secondary" } };

export const Tertiary: Story = { args: { variant: "tertiary" } };

export const Disabled: Story = { args: { disabled: true } };

export const WithIcon: Story = {
  render: (args) => ({
    components: { Button },
    setup: () => ({ args }),
    template: `
      <Button v-bind="args">
        버튼
        <template #right-icon>
          <svg aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path d="M5 12h14m-6-6 6 6-6 6" />
          </svg>
        </template>
      </Button>
    `,
  }),
};

// Figma의 Type x Size 매트릭스(default / disabled)와 비교하기 위한 전체 보기
export const Matrix: Story = {
  render: () => ({
    components: { Button },
    setup: () => ({ variants, sizes }),
    template: `
      <div class="flex flex-col gap-6">
        <template v-for="disabled in [false, true]" :key="String(disabled)">
          <div v-for="variant in variants" :key="variant + disabled" class="flex items-center gap-4">
            <Button v-for="size in sizes" :key="size" :disabled="disabled" :size="size" :variant="variant">
              버튼
            </Button>
          </div>
        </template>
      </div>
    `,
  }),
};
