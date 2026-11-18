import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { Textarea } from "./textarea";

const meta: Meta<typeof Textarea> = {
  title: "Inputs/Textarea",
  component: Textarea,
  args: {
    label: "레이블",
    placeholder: "내용을 입력하세요",
    hint: "입력시 필요한 정보를 입력해 주세요",
    maxLength: 100,
  },
  argTypes: {
    disabled: { control: { type: "boolean" } },
    readOnly: { control: { type: "boolean" } },
  },
  decorators: [
    (Story) => (
      <div className="w-87.5">
        <Story />
      </div>
    ),
  ],
};

export default meta;

type Story = StoryObj<typeof Textarea>;

export const Default: Story = {};

// 입력하면 포커스 상태(보라색 테두리)와 카운터 숫자 색을 볼 수 있다.
export const WithValue: Story = { args: { defaultValue: "입력 값" } };

// 최대 글자 수를 넘으면 입력은 되지만 카운터가 빨갛게 바뀐다. 오류 문구는 error로 넣는다.
export const OverLimit: Story = {
  args: {
    defaultValue: "가".repeat(120),
    error: "100자 이내로 입력해 주세요",
  },
};

export const Error: Story = {
  args: { defaultValue: "입력 값", error: "오류가 있는 경우 입력해주세요" },
};

export const Success: Story = {
  args: { defaultValue: "입력 값", success: "메시지를 입력해 주세요" },
};

export const Disabled: Story = {
  args: { disabled: true, defaultValue: "입력 값", hint: undefined },
};

export const ReadOnly: Story = {
  args: { readOnly: true, defaultValue: "입력 값", hint: undefined },
};

// 카운터 없이 쓰는 형태.
export const WithoutCounter: Story = { args: { maxLength: undefined } };

function ControlledTextarea(
  args: React.ComponentProps<typeof Textarea>,
): React.JSX.Element {
  const [value, setValue] = useState("입력 값");
  return (
    <Textarea
      {...args}
      onChange={(event) => {
        setValue(event.target.value);
      }}
      value={value}
    />
  );
}

export const Controlled: Story = {
  render: (args) => <ControlledTextarea {...args} />,
};

// 라벨 없이 쓰는 형태. 접근 가능한 이름(aria-label)이 필수다.
export const WithoutLabel: Story = {
  render: () => (
    <Textarea
      aria-label="문의 내용"
      maxLength={100}
      placeholder="문의 내용을 입력하세요"
    />
  ),
};

// Figma의 State 매트릭스(text_area)와 비교하기 위한 전체 보기.
// focused는 입력창을 직접 클릭해서 확인한다.
export const Matrix: Story = {
  decorators: [],
  render: () => (
    <div className="grid grid-cols-[repeat(5,22.5rem)] gap-10">
      <Textarea
        hint="입력시 필요한 정보를 입력해 주세요"
        label="레이블"
        maxLength={100}
        placeholder="내용을 입력하세요"
      />
      <Textarea
        defaultValue={"가".repeat(120)}
        error="오류가 있는 경우 입력해주세요"
        label="레이블"
        maxLength={100}
      />
      <Textarea
        defaultValue={"가".repeat(98)}
        label="레이블"
        maxLength={100}
        success="메시지를 입력해 주세요"
      />
      <Textarea
        defaultValue={"가".repeat(98)}
        disabled
        label="레이블"
        maxLength={100}
      />
      <Textarea
        defaultValue={"가".repeat(98)}
        label="레이블"
        maxLength={100}
        readOnly
      />
    </div>
  ),
};
