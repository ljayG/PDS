import type { Meta, StoryObj } from "@storybook/react";
import { ButtonText } from "./button-text";
import type { ButtonTextSize, ButtonTextVariant } from "./button-text";

const variants: ButtonTextVariant[] = ["primary", "secondary"];
const sizes: ButtonTextSize[] = ["large", "medium", "small"];

const meta: Meta<typeof ButtonText> = {
  title: "Actions/Button/Text",
  component: ButtonText,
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

type Story = StoryObj<typeof ButtonText>;

export const Primary: Story = {};

export const Secondary: Story = { args: { variant: "secondary" } };

export const Disabled: Story = { args: { disabled: true } };

// Figma의 Type x Size 매트릭스(default / disabled)와 비교하기 위한 전체 보기
export const Matrix: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      {[false, true].map((disabled) =>
        variants.map((variant) => (
          <div
            className="flex items-center gap-6"
            key={`${variant}-${disabled}`}
          >
            {sizes.map((size) => (
              <ButtonText
                disabled={disabled}
                key={size}
                size={size}
                variant={variant}
              >
                버튼
              </ButtonText>
            ))}
          </div>
        )),
      )}
    </div>
  ),
};
