import type { Meta, StoryObj } from "@storybook/react";
import { ButtonIcon } from "./button-icon";
import type { ButtonIconSize, ButtonIconVariant } from "./button-icon";

const variants: ButtonIconVariant[] = ["ghost", "outlined"];
const sizes: ButtonIconSize[] = ["large", "medium", "small"];

function Search(): React.JSX.Element {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      viewBox="0 0 24 24"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-4-4" />
    </svg>
  );
}

const meta: Meta<typeof ButtonIcon> = {
  title: "Actions/Button/Icon",
  component: ButtonIcon,
  args: {
    "aria-label": "검색",
    children: <Search />,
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
              <Search />
            </ButtonIcon>
          ))}
        </div>
      ))}
    </div>
  ),
};
