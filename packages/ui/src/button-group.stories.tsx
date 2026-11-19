import type { Meta, StoryObj } from "@storybook/react";
import { ellipsisHorizontal } from "@acme/icons";
import { Button } from "./button";
import { ButtonGroup } from "./button-group";
import { ButtonIcon } from "./button-icon";
import { ButtonText } from "./button-text";
import { Checkbox } from "./checkbox";
import { Icon } from "./icon";

const meta: Meta<typeof ButtonGroup> = {
  title: "Actions/Button/Group",
  component: ButtonGroup,
  argTypes: {
    align: { control: { type: "radio" }, options: ["horizontal", "vertical"] },
    type: { control: { type: "radio" }, options: ["equal", "split", "dismiss"] },
  },
  // Figma 샘플 화면 폭(390px)에 맞춘다
  decorators: [
    (Story) => (
      <div className="w-97.5">
        <Story />
      </div>
    ),
  ],
};

export default meta;

type Story = StoryObj<typeof ButtonGroup>;

export const EqualDuo: Story = {
  args: { type: "equal" },
  render: (args) => (
    <ButtonGroup {...args}>
      <Button variant="tertiary">버튼</Button>
      <Button>버튼</Button>
    </ButtonGroup>
  ),
};

export const SplitDuo: Story = {
  args: { type: "split" },
  render: (args) => (
    <ButtonGroup {...args}>
      <Button variant="tertiary">버튼</Button>
      <Button>버튼</Button>
    </ButtonGroup>
  ),
};

export const EqualTrio: Story = {
  args: { type: "equal" },
  render: (args) => (
    <ButtonGroup {...args}>
      <Button variant="tertiary">버튼</Button>
      <Button variant="tertiary">버튼</Button>
      <Button>버튼</Button>
    </ButtonGroup>
  ),
};

// 세로 배치는 Figma처럼 Primary를 위에 둔다
export const Vertical: Story = {
  args: { align: "vertical" },
  render: (args) => (
    <ButtonGroup {...args}>
      <Button>버튼</Button>
      <Button variant="tertiary">버튼</Button>
    </ButtonGroup>
  ),
};

// 세로 3개(Figma equal-trio vertical). Primary를 위에 둔다
export const VerticalTrio: Story = {
  args: { align: "vertical" },
  render: (args) => (
    <ButtonGroup {...args}>
      <Button>버튼</Button>
      <Button variant="tertiary">버튼</Button>
      <Button variant="tertiary">버튼</Button>
    </ButtonGroup>
  ),
};

// with icon: split에 아이콘 버튼(48)과 medium 버튼(48)을 넣는다. Figma 아이콘은 자리표시라 예시 아이콘을 썼다
export const WithIcon: Story = {
  args: { type: "split" },
  render: (args) => (
    <ButtonGroup {...args}>
      <ButtonIcon aria-label="더보기">
        <Icon icon={ellipsisHorizontal} />
      </ButtonIcon>
      <Button size="medium">버튼</Button>
    </ButtonGroup>
  ),
};

// dismiss 가로: 체크박스는 왼쪽, medium 버튼들은 오른쪽에 붙는다
export const Dismiss: Story = {
  args: { type: "dismiss" },
  render: (args) => (
    <ButtonGroup {...args}>
      <Checkbox defaultChecked size="medium">
        다시 보지 않기
      </Checkbox>
      <Button size="medium" variant="tertiary">
        버튼
      </Button>
      <Button size="medium">버튼</Button>
    </ButtonGroup>
  ),
};

// dismiss 세로: 버튼은 전체 폭, 텍스트 버튼은 가운데 내용 폭
export const DismissVertical: Story = {
  args: { type: "dismiss", align: "vertical" },
  render: (args) => (
    <ButtonGroup {...args}>
      <Button>버튼</Button>
      <ButtonText size="medium" variant="secondary">
        오늘 하루 그만 보기
      </ButtonText>
    </ButtonGroup>
  ),
};

// 화면 하단 고정 배치 예시(Figma 샘플): 위 40, 아래 24 여백은 사용하는 쪽에서 준다
export const BottomFixed: Story = {
  args: { type: "split", className: "pt-10 pb-6" },
  render: (args) => (
    <ButtonGroup {...args}>
      <Button variant="tertiary">버튼</Button>
      <Button>버튼</Button>
    </ButtonGroup>
  ),
};
