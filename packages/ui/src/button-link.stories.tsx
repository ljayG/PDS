import type { Meta, StoryObj } from "@storybook/react";
import { ButtonLink } from "./button-link";
import type { ButtonLinkSize, ButtonLinkVariant } from "./button-link";

const variants: ButtonLinkVariant[] = ["default", "subtle"];
const sizes: ButtonLinkSize[] = ["large", "medium", "small"];

function OpenNewWindow(): React.JSX.Element {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      viewBox="0 0 24 24"
    >
      <path d="M14 4h6v6m0-6-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
    </svg>
  );
}

const meta: Meta<typeof ButtonLink> = {
  title: "Actions/Button/Link",
  component: ButtonLink,
  args: {
    children: "버튼",
    // .invalid는 방문 기록이 생기지 않아 visited 색이 보이지 않고, 클릭해도 이동하지 않게 막는다
    href: "https://example.invalid",
    onClick: (event) => {
      event.preventDefault();
    },
    variant: "default",
    size: "large",
    rightIcon: <OpenNewWindow />,
  },
  argTypes: {
    variant: { control: { type: "radio" }, options: variants },
    size: { control: { type: "radio" }, options: sizes },
    disabled: { control: { type: "boolean" } },
  },
};

export default meta;

type Story = StoryObj<typeof ButtonLink>;

export const Default: Story = {};

export const Subtle: Story = { args: { variant: "subtle" } };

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
              <ButtonLink
                disabled={disabled}
                href="https://example.invalid"
                key={size}
                onClick={(event) => {
                  event.preventDefault();
                }}
                rightIcon={<OpenNewWindow />}
                size={size}
                variant={variant}
              >
                버튼
              </ButtonLink>
            ))}
          </div>
        )),
      )}
    </div>
  ),
};
