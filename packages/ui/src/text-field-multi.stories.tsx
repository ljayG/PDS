import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { TextFieldMulti, type TextFieldMultiSize } from "./text-field-multi";

const sizes: TextFieldMultiSize[] = ["large", "medium", "small"];
const card = [4, 4, 4, 4];

const meta: Meta<typeof TextFieldMulti> = {
  title: "Inputs/TextFieldMulti",
  component: TextFieldMulti,
  args: {
    label: "레이블",
    segments: card,
    hint: "입력시 필요한 정보를 입력해 주세요",
    size: "large",
  },
  argTypes: {
    size: { control: { type: "radio" }, options: sizes },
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

type Story = StoryObj<typeof TextFieldMulti>;

// 칸이 차면 다음 칸으로 넘어간다. 16자리를 붙여넣으면 네 칸에 나뉘어 들어간다.
export const Default: Story = {};

export const WithValue: Story = { args: { defaultValue: ["1234", "5678", "9012", "3456"] } };

// 3, 4번째 칸을 가린다.
export const Masked: Story = {
  args: { defaultValue: ["1234", "5678", "9012", "3456"], maskedSegments: [2, 3], hint: undefined },
};

// 유효기간: 두 칸, 구분자 "/".
export const Expiry: Story = {
  args: { label: "카드 유효기간", segments: [2, 2], separator: "/", placeholder: ["MM", "YY"], hint: undefined },
};

export const Error: Story = {
  args: { defaultValue: ["1234", "3456", "5678", "9012"], error: "오류가 있는 경우 입력해주세요" },
};

export const Disabled: Story = { args: { disabled: true, hint: undefined } };

export const ReadOnly: Story = {
  args: { readOnly: true, defaultValue: ["1234", "5678", "9012", "3456"], hint: undefined },
};

function ControlledDemo(): React.JSX.Element {
  const [value, setValue] = useState(["", "", "", ""]);
  return (
    <div className="flex flex-col gap-4">
      <TextFieldMulti label="카드번호" onChange={setValue} segments={card} value={value} />
      <p className="text-body-small text-text-subtle">값: {value.join("") || "없음"}</p>
    </div>
  );
}

export const Controlled: Story = { render: () => <ControlledDemo /> };

// Figma의 Size x State 매트릭스(Text_field__multi)와 비교하기 위한 전체 보기.
export const Matrix: Story = {
  decorators: [],
  render: () => (
    <div className="flex flex-col gap-8">
      {sizes.map((size) => {
        const common = { label: "레이블", segments: card, size };
        const filled = ["1234", "5678", "9012", "3456"];
        return (
          <div className="grid grid-cols-[repeat(5,22.5rem)] gap-6" key={size}>
            <TextFieldMulti {...common} hint="입력시 필요한 정보를 입력해 주세요" />
            <TextFieldMulti {...common} defaultValue={filled} error="오류가 있는 경우 입력해주세요" />
            <TextFieldMulti {...common} defaultValue={filled} success="메시지를 입력해 주세요" />
            <TextFieldMulti {...common} disabled />
            <TextFieldMulti {...common} defaultValue={filled} readOnly />
          </div>
        );
      })}
    </div>
  ),
};
