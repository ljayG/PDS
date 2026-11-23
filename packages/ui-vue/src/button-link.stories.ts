import type { Meta, StoryObj } from "@storybook/vue3-vite";
import { ButtonLink } from "./button-link";
import type { ButtonLinkSize, ButtonLinkVariant } from "./button-link";

// React 스토리(packages/ui/src/button-link.stories.tsx)와 같은 구성이다.
const variants: ButtonLinkVariant[] = ["default", "subtle"];
const sizes: ButtonLinkSize[] = ["large", "medium", "small"];

// .invalid는 방문 기록이 생기지 않아 visited 색이 보이지 않고, 클릭해도 이동하지 않게 막는다
const href = "https://example.invalid";
const prevent = (event: MouseEvent): void => {
  event.preventDefault();
};

const openNewWindow = `
  <svg aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
    <path d="M14 4h6v6m0-6-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
  </svg>
`;

interface Args {
  href?: string;
  variant?: ButtonLinkVariant;
  size?: ButtonLinkSize;
  disabled?: boolean;
}

const meta: Meta<Args> = {
  title: "Actions/Button/Link",
  component: ButtonLink,
  args: {
    href,
    variant: "default",
    size: "large",
    disabled: false,
  },
  argTypes: {
    variant: { control: { type: "radio" }, options: variants },
    size: { control: { type: "radio" }, options: sizes },
    disabled: { control: { type: "boolean" } },
  },
  render: (args) => ({
    components: { ButtonLink },
    setup: () => ({ args, prevent }),
    template: `
      <ButtonLink v-bind="args" @click="prevent">
        버튼
        <template #right-icon>${openNewWindow}</template>
      </ButtonLink>
    `,
  }),
};

export default meta;

type Story = StoryObj<Args>;

export const Default: Story = {};

export const Subtle: Story = { args: { variant: "subtle" } };

export const Disabled: Story = { args: { disabled: true } };

// Figma의 Type x Size 매트릭스(default / disabled)와 비교하기 위한 전체 보기
export const Matrix: Story = {
  render: () => ({
    components: { ButtonLink },
    setup: () => ({ variants, sizes, href, prevent }),
    template: `
      <div class="flex flex-col gap-4">
        <template v-for="disabled in [false, true]" :key="String(disabled)">
          <div v-for="variant in variants" :key="variant + disabled" class="flex items-center gap-6">
            <ButtonLink
              v-for="size in sizes"
              :key="size"
              :disabled="disabled"
              :href="href"
              :size="size"
              :variant="variant"
              @click="prevent"
            >
              버튼
              <template #right-icon>${openNewWindow}</template>
            </ButtonLink>
          </div>
        </template>
      </div>
    `,
  }),
};
