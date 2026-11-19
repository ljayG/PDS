import type { Meta, StoryObj } from "@storybook/react";
import { search } from "@acme/icons";
import { ButtonIcon } from "./button-icon";
import { Icon } from "./icon";
import type { ButtonIconSize, ButtonIconVariant } from "./button-icon";

const variants: ButtonIconVariant[] = ["ghost", "outlined"];
const sizes: ButtonIconSize[] = ["large", "medium", "small"];

const meta: Meta<typeof ButtonIcon> = {
  title: "Actions/Button/Icon",
  component: ButtonIcon,
  args: {
    "aria-label": "검색",
    children: <Icon icon={search} />,
    variant: "ghost",
    size: "large",
  },
  argTypes: {
    variant: { control: { type: "radio" }, options: variants },
    size: { control: { type: "radio" }, options: sizes },
  },
};

export default meta;

type Story = StoryObj<typeof ButtonIcon>;

export const Ghost: Story = {};

export const Outlined: Story = { args: { variant: "outlined" } };

// Figma의 Type x Size 매트릭스와 비교하기 위한 전체 보기
export const Matrix: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      {variants.map((variant) => (
        <div className="flex items-center gap-6" key={variant}>
          {sizes.map((size) => (
            <ButtonIcon
              aria-label="검색"
              key={size}
              size={size}
              variant={variant}
            >
              <Icon icon={search} />
            </ButtonIcon>
          ))}
        </div>
      ))}
    </div>
  ),
};
