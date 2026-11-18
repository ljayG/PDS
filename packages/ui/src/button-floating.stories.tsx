import type { Meta, StoryObj } from "@storybook/react";
import { ButtonFloating } from "./button-floating";

function ArrowUp(): React.JSX.Element {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      viewBox="0 0 24 24"
    >
      <path d="M12 19V5m-6 6 6-6 6 6" />
    </svg>
  );
}

const meta: Meta<typeof ButtonFloating> = {
  title: "Actions/Button/Floating",
  component: ButtonFloating,
  args: {
    "aria-label": "맨 위로",
    children: <ArrowUp />,
  },
};

export default meta;

type Story = StoryObj<typeof ButtonFloating>;

export const Default: Story = {};
