import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { Select, type SelectProps } from "./select";

const options = [
  { value: "1", label: "옵션 1" },
  { value: "2", label: "옵션 2" },
  { value: "3", label: "옵션 3" },
  { value: "4", label: "옵션 4" },
  { value: "5", label: "옵션 5" },
];

const manyOptions = Array.from({ length: 12 }, (_, i) => ({
  value: String(i + 1),
  label: `옵션 ${i + 1}`,
}));

const meta: Meta<typeof Select> = {
  title: "Inputs/Select",
  component: Select,
  args: { label: "레이블", options, hint: "입력시 필요한 정보를 입력해 주세요" },
  argTypes: {
    size: { control: { type: "radio" }, options: ["large", "medium", "small"] },
    mobileType: { control: { type: "radio" }, options: ["bottomSheet", "dropdown"] },
    disabled: { control: { type: "boolean" } },
    readOnly: { control: { type: "boolean" } },
  },
  // Figma 샘플 화면 안 폭(350px = 390 - 좌우 20, 11365:40580). 컴포넌트 variant 프레임은 360. 아래에 목록이 펼쳐질 공간을 둔다.
  decorators: [
    (Story) => (
      <div className="h-96 w-87.5">
        <Story />
      </div>
    ),
  ],
};

export default meta;

type Story = StoryObj<typeof Select>;

// md 미만 너비에서는 바텀시트, md 이상에서는 드롭다운으로 열린다.
export const Default: Story = {};

export const Selected: Story = { args: { defaultValue: "2" } };

export const Medium: Story = { args: { size: "medium" } };

export const Small: Story = { args: { size: "small" } };

// 목록은 항목 5개 높이까지 보이고 넘치면 스크롤된다.
export const ManyOptions: Story = { args: { options: manyOptions } };

export const Error: Story = { args: { error: "오류가 있는 경우 입력해주세요" } };

export const Success: Story = { args: { defaultValue: "1", success: "메시지를 입력해 주세요" } };

export const Disabled: Story = { args: { disabled: true } };

export const ReadOnly: Story = { args: { defaultValue: "1", readOnly: true } };

// 예외: 모바일에서도 드롭다운으로 연다.
export const MobileDropdown: Story = { args: { mobileType: "dropdown" } };

function ControlledDemo(args: SelectProps): React.JSX.Element {
  const [value, setValue] = useState("");
  return (
    <div className="flex flex-col gap-4">
      <Select {...args} onChange={setValue} value={value} />
      <p className="text-body-small text-text-subtle">선택값: {value || "없음"}</p>
    </div>
  );
}

// 제어 컴포넌트: 선택값을 바깥 상태로 관리한다.
export const Controlled: Story = {
  render: (args) => <ControlledDemo {...args} />,
};
