import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { ellipsisHorizontal, popoverInfo } from "@acme/icons";
import { Button } from "./button";
import { ButtonIcon } from "./button-icon";
import { Icon } from "./icon";
import { Popover } from "./popover";
import type { PopoverAlign, PopoverSide } from "./popover";

const sides: PopoverSide[] = ["top", "bottom"];
const aligns: PopoverAlign[] = ["start", "center", "end"];

const meta: Meta<typeof Popover> = {
  title: "Overlay/Popover",
  component: Popover,
  args: {
    title: "팝오버 제목",
    content: "특정 UI 요소와 관련하여 더 많은 정보, 추가적인 액션 또는 간단한 입력 필드를 제공할 때 사용",
    action: { label: "바로가기" },
    side: "top",
    align: "center",
  },
  argTypes: {
    side: { control: { type: "radio" }, options: sides },
    align: { control: { type: "radio" }, options: aligns },
  },
  // Popover가 위아래로 열릴 공간
  decorators: [
    (Story) => (
      <div className="flex min-h-120 items-center justify-center">
        <Story />
      </div>
    ),
  ],
};

export default meta;

type Story = StoryObj<typeof Popover>;

// Figma 샘플(popover_click): 24px 아이콘 버튼 위에 열린다(Arrow=center, Direction=bottom).
export const Default: Story = {
  render: (args) => (
    <Popover {...args}>
      <ButtonIcon aria-label="안내 보기" size="small">
        <Icon className="text-icon-gray" icon={popoverInfo} />
      </ButtonIcon>
    </Popover>
  ),
};

export const WithoutAction: Story = { ...Default, args: { action: undefined } };

// 글 끝의 작은 아이콘 버튼으로 Popover를 여는 예(Tooltip InlineText와 같은 모양). 아이콘은 글자 크기에 맞춰 16px로 줄 안에 둔다.
export const InlineText: Story = {
  args: {
    title: "안내",
    content: "자세한 내용은 고객센터에서 확인할 수 있습니다. 상담 가능 시간은 평일 09:00~18:00입니다.",
    action: { label: "고객센터 바로가기" },
  },
  render: (args) => (
    <p className="text-body-medium text-text-basic">
      안내를 제공하고 있습니다.{" "}
      <Popover {...args} className="align-middle">
        <button
          aria-label="안내 자세히 보기"
          className="inline-flex cursor-pointer rounded-xsmall text-icon-gray hover:bg-action-neutral-hover"
          type="button"
        >
          <Icon icon={popoverInfo} size={16} />
        </button>
      </Popover>
    </p>
  ),
};

// 본문에 작은 메뉴를 넣은 예(Figma 가이드: 계좌번호 옆 더보기 메뉴).
export const Menu: Story = {
  args: {
    title: "계좌 메뉴",
    action: undefined,
    side: "bottom",
    align: "end",
    content: (
      <ul className="flex flex-col">
        {["계좌번호 복사", "계좌 이름 변경", "거래내역 보기"].map((label) => (
          <li key={label}>
            <button
              className="w-full cursor-pointer rounded-xsmall px-1 py-2 text-left text-body-small text-text-basic hover:bg-action-neutral-hover"
              type="button"
            >
              {label}
            </button>
          </li>
        ))}
      </ul>
    ),
  },
  render: (args) => (
    <Popover {...args}>
      <ButtonIcon aria-label="계좌 메뉴" size="small">
        <Icon className="text-icon-gray" icon={ellipsisHorizontal} />
      </ButtonIcon>
    </Popover>
  ),
};

// open, onOpenChange로 바깥에서 열림 상태를 다루는 예.
export const Controlled: Story = {
  render: function Render(args) {
    const [open, setOpen] = useState(false);
    return (
      <div className="flex flex-col items-center gap-4">
        <p className="text-body-small text-text-subtle">열림: {open ? "예" : "아니오"}</p>
        <Popover {...args} onOpenChange={setOpen} open={open}>
          <Button size="small" variant="secondary">
            열기
          </Button>
        </Popover>
      </div>
    );
  },
};

// 위치 조합 비교. 버튼을 누를 때마다 열고 닫는다.
export const Placements: Story = {
  render: (args) => (
    <div className="grid grid-cols-3 gap-x-24 gap-y-64 py-56">
      {sides.flatMap((side) =>
        aligns.map((align) => (
          <Popover {...args} align={align} key={`${side}-${align}`} side={side}>
            <Button size="small" variant="secondary">
              {side} {align}
            </Button>
          </Popover>
        )),
      )}
    </div>
  ),
};
