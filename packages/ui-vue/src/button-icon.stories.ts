import type { Meta, StoryObj } from "@storybook/vue3-vite";
import { search } from "@acme/icons";
import { ButtonIcon } from "./button-icon";
import { Icon } from "./icon";
import type { ButtonIconSize, ButtonIconVariant } from "./button-icon";

// React 스토리(packages/ui/src/button-icon.stories.tsx)와 같은 구성이다.
const variants: ButtonIconVariant[] = ["ghost", "outlined"];
const sizes: ButtonIconSize[] = ["large", "medium", "small"];

interface Args {
  ariaLabel: string;
  variant?: ButtonIconVariant;
  size?: ButtonIconSize;
}

const meta: Meta<Args> = {
  title: "Actions/Button/Icon",
  component: ButtonIcon,
  args: {
    ariaLabel: "검색",
    variant: "ghost",
    size: "large",
  },
  argTypes: {
    variant: { control: { type: "radio" }, options: variants },
    size: { control: { type: "radio" }, options: sizes },
  },
  render: (args) => ({
    components: { ButtonIcon, Icon },
    setup: () => ({ args, search }),
    template: '<ButtonIcon v-bind="args"><Icon :icon="search" /></ButtonIcon>',
  }),
};

export default meta;

type Story = StoryObj<Args>;

export const Ghost: Story = {};

export const Outlined: Story = { args: { variant: "outlined" } };

// Figma의 Type x Size 매트릭스와 비교하기 위한 전체 보기
export const Matrix: Story = {
  render: () => ({
    components: { ButtonIcon, Icon },
    setup: () => ({ variants, sizes, search }),
    template: `
      <div class="flex flex-col gap-4">
        <div v-for="variant in variants" :key="variant" class="flex items-center gap-6">
          <ButtonIcon v-for="size in sizes" :key="size" aria-label="검색" :size="size" :variant="variant">
            <Icon :icon="search" />
          </ButtonIcon>
        </div>
      </div>
    `,
  }),
};
