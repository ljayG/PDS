import type { Meta, StoryObj } from "@storybook/vue3-vite";
import { ButtonFloating } from "./button-floating";

// React 스토리(packages/ui/src/button-floating.stories.tsx)와 같은 구성이다.
interface Args {
  ariaLabel: string;
}

const meta: Meta<Args> = {
  title: "Actions/Button/Floating",
  component: ButtonFloating,
  args: { ariaLabel: "맨 위로" },
  render: (args) => ({
    components: { ButtonFloating },
    setup: () => ({ args }),
    template: `
      <ButtonFloating v-bind="args">
        <svg aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <path d="M12 19V5m-6 6 6-6 6 6" />
        </svg>
      </ButtonFloating>
    `,
  }),
};

export default meta;

type Story = StoryObj<Args>;

export const Default: Story = {};
