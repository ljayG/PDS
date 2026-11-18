import type { Meta, StoryObj } from "@storybook/react";
import { Button } from "./button";
import { ButtonGroup } from "./button-group";

const meta: Meta<typeof ButtonGroup> = {
  title: "Actions/Button/Group",
  component: ButtonGroup,
  argTypes: {
    align: { control: { type: "radio" }, options: ["horizontal", "vertical"] },
    type: { control: { type: "radio" }, options: ["equal", "split"] },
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
