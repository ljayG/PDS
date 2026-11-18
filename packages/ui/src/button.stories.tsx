import type { Meta, StoryObj } from "@storybook/react";
import { Button } from "./button";
import type { ButtonSize, ButtonVariant } from "./button";

const variants: ButtonVariant[] = ["primary", "secondary", "tertiary"];
const sizes: ButtonSize[] = ["large", "medium", "small", "xsmall"];

const meta: Meta<typeof Button> = {
  title: "Actions/Button/Filled",
  component: Button,
  args: {
    children: "버튼",
    variant: "primary",
    size: "large",
  },
  argTypes: {
    variant: { control: { type: "radio" }, options: variants },
    size: { control: { type: "radio" }, options: sizes },
    disabled: { control: { type: "boolean" } },
  },
};

export default meta;

type Story = StoryObj<typeof Button>;

export const Primary: Story = {};

export const Secondary: Story = { args: { variant: "secondary" } };

export const Tertiary: Story = { args: { variant: "tertiary" } };

export const Disabled: Story = { args: { disabled: true } };

function ArrowRight(): React.JSX.Element {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      viewBox="0 0 24 24"
    >
      <path d="M5 12h14m-6-6 6 6-6 6" />
    </svg>
  );
}

export const WithIcon: Story = { args: { rightIcon: <ArrowRight /> } };

// Figma의 Type x Size 매트릭스(default / disabled)와 비교하기 위한 전체 보기
export const Matrix: Story = {
  render: () => (
    <div className="flex flex-col gap-6">
      {[false, true].map((disabled) =>
        variants.map((variant) => (
          <div className="flex items-center gap-4" key={`${variant}-${disabled}`}>
            {sizes.map((size) => (
              <Button
                disabled={disabled}
                key={size}
                size={size}
                variant={variant}
              >
                버튼
              </Button>
            ))}
          </div>
        )),
      )}
    </div>
  ),
};
