import type { Meta, StoryObj } from "@storybook/react";
import { inquiryFill, popoverInfo } from "@acme/icons";
import { Button } from "./button";
import { ButtonIcon } from "./button-icon";
import { Icon } from "./icon";
import { Tooltip } from "./tooltip";
import type { TooltipAlign, TooltipSide } from "./tooltip";

const sides: TooltipSide[] = ["top", "bottom", "left", "right"];
const aligns: TooltipAlign[] = ["start", "center", "end"];

const meta: Meta<typeof Tooltip> = {
  title: "Overlay/Tooltip",
  component: Tooltip,
  args: {
    content: "툴팁은 간단한 정보만",
    side: "top",
    align: "center",
    variant: "dark",
  },
  argTypes: {
    side: { control: { type: "radio" }, options: sides },
    align: { control: { type: "radio" }, options: aligns },
    variant: { control: { type: "radio" }, options: ["dark", "light"] },
  },
  // 툴팁이 위아래로 열릴 공간
  decorators: [
    (Story) => (
      <div className="flex min-h-60 items-center justify-center">
        <Story />
      </div>
    ),
  ],
};

export default meta;

type Story = StoryObj<typeof Tooltip>;

// Figma 샘플 1: 버튼 위 툴팁(Arrow=center, Direction=bottom).
export const Default: Story = {
  render: (args) => (
    <Tooltip {...args}>
      <Button size="medium">버튼</Button>
    </Tooltip>
  ),
};

export const Light: Story = { ...Default, args: { variant: "light" } };

export const WithIcon: Story = { ...Default, args: { icon: inquiryFill } };

// Figma 샘플 2: 아이콘 버튼 오른쪽 툴팁(Arrow=right, Direction=left).
export const IconButton: Story = {
  args: { side: "right", align: "start", content: "마이페이지" },
  render: (args) => (
    <Tooltip {...args}>
      <ButtonIcon aria-label="마이페이지 안내">
        <Icon icon={inquiryFill} />
      </ButtonIcon>
    </Tooltip>
  ),
};

// 글 끝의 작은 아이콘 버튼에 툴팁을 단 예. 아이콘은 글자 크기에 맞춰 16px로 줄 안에 둔다.
export const InlineText: Story = {
  args: { content: "자세한 내용은 고객센터에서 확인할 수 있습니다." },
  render: (args) => (
    <p className="text-body-medium text-text-basic">
      안내를 제공하고 있습니다.{" "}
      <Tooltip {...args} className="align-middle">
        <button
          aria-label="안내 자세히 보기"
          className="inline-flex cursor-pointer rounded-xsmall text-icon-gray hover:bg-action-neutral-hover"
          type="button"
        >
          <Icon icon={popoverInfo} size={16} />
        </button>
      </Tooltip>
    </p>
  ),
};

export const LongText: Story = {
  ...Default,
  args: {
    content:
      "비밀번호는 8~16자리 영문, 숫자, 특수문자를 모두 포함해야 합니다. 이전에 쓴 비밀번호는 다시 쓸 수 없습니다.",
  },
};

// 위치 조합 비교. 각 버튼에 마우스를 올리거나 Tab으로 포커스한다.
export const Placements: Story = {
  render: (args) => (
    <div className="grid grid-cols-3 gap-x-40 gap-y-24 p-16">
      {sides.flatMap((side) =>
        aligns.map((align) => (
          <Tooltip {...args} align={align} key={`${side}-${align}`} side={side}>
            <Button size="small" variant="secondary">
              {side} {align}
            </Button>
          </Tooltip>
        )),
      )}
    </div>
  ),
};
