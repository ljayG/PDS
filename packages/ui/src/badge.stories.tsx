import type { Meta, StoryObj } from "@storybook/react";
import { Badge } from "./badge";
import type { BadgeColor, BadgeLabelType, BadgeSize } from "./badge";

const types: BadgeLabelType[] = ["outline", "solid", "solid-pastel"];
const colors: BadgeColor[] = [
  "primary",
  "secondary",
  "tertiary",
  "point",
  "danger",
  "warning",
  "success",
  "info",
];
const sizes: BadgeSize[] = ["large", "medium"];

interface LabelArgs {
  type: BadgeLabelType;
  color: BadgeColor;
  size: BadgeSize;
  children: string;
}

const meta: Meta<LabelArgs> = {
  title: "Data Display/Badge",
  args: {
    type: "solid-pastel",
    color: "primary",
    size: "medium",
    children: "Label",
  },
  argTypes: {
    type: { control: { type: "radio" }, options: types },
    color: { control: { type: "select" }, options: colors },
    size: { control: { type: "radio" }, options: sizes },
  },
  render: (args) => <Badge {...args} />,
};

export default meta;

type Story = StoryObj<LabelArgs>;

export const Default: Story = {};

// Figma Badge__labeling 세트처럼 type별로 8가지 색을 나란히 본다. warning solid만 글자를 어둡게 했다.
export const Colors: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      {sizes.map((size) =>
        types.map((type) => (
          <div
            className="flex flex-wrap items-center gap-2"
            key={`${size}-${type}`}
          >
            {colors.map((color) => (
              <Badge color={color} key={color} size={size} type={type}>
                Label
              </Badge>
            ))}
          </div>
        )),
      )}
    </div>
  ),
};

function BellIcon(): React.JSX.Element {
  return (
    <svg
      aria-hidden="true"
      className="size-6 text-icon-gray"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      viewBox="0 0 24 24"
    >
      <path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15L6 16Z" />
      <path d="M10 20.5a2 2 0 0 0 4 0" />
    </svg>
  );
}

// 알림 배지: 점, 숫자(99를 넘으면 +99), N. 보이는 표시 대신 label을 읽는다.
export const Alert: Story = {
  render: () => (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-4">
        <Badge label="새 기능" type="dot" />
        <Badge count={3} label="읽지 않은 알림 3개" type="count" />
        <Badge count={12} label="읽지 않은 알림 12개" type="count" />
        <Badge count={120} label="읽지 않은 알림 120개" type="count" />
        <Badge label="새 메시지" type="status" />
      </div>
      {/* Figma 샘플처럼 알림 아이콘 위에 겹친다. 위치는 감싸는 쪽이 정한다. */}
      <div className="flex items-center gap-6">
        <span className="relative inline-flex">
          <BellIcon />
          <Badge
            className="absolute right-0 bottom-0.5"
            label="새 알림"
            type="dot"
          />
        </span>
        <span className="relative inline-flex">
          <BellIcon />
          <Badge
            className="absolute -top-2 -right-3"
            count={8}
            label="읽지 않은 알림 8개"
            type="count"
          />
        </span>
      </div>
    </div>
  ),
};

// Figma 샘플(11389:87351): 제목 옆 라벨 배지(간격 8)
export const WithTitle: Story = {
  render: () => (
    <div className="flex w-87.5 items-center gap-2">
      <span className="text-body-medium font-semibold text-text-basic">
        List-title
      </span>
      <Badge type="solid">인기</Badge>
      <Badge color="point" type="solid">
        신규
      </Badge>
    </div>
  ),
};
