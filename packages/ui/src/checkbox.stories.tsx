import type { Meta, StoryObj } from "@storybook/react";
import { Checkbox } from "./checkbox";
import type { CheckboxSize, CheckboxVariant } from "./checkbox";

const sizes: CheckboxSize[] = ["large", "medium"];
const variants: CheckboxVariant[] = ["box", "check"];

const meta: Meta<typeof Checkbox> = {
  title: "Checkbox",
  component: Checkbox,
  args: {
    children: "체크박스",
    variant: "box",
    size: "large",
  },
  argTypes: {
    variant: { control: { type: "radio" }, options: variants },
    size: { control: { type: "radio" }, options: sizes },
    checked: { control: { type: "boolean" } },
    indeterminate: { control: { type: "boolean" } },
    disabled: { control: { type: "boolean" } },
  },
};

export default meta;

type Story = StoryObj<typeof Checkbox>;

export const Default: Story = {};

export const Checked: Story = { args: { defaultChecked: true } };

export const Indeterminate: Story = { args: { indeterminate: true } };

export const Disabled: Story = { args: { disabled: true } };

// 박스 없이 체크 표시만 있는 형태 (Figma check__item)
export const Check: Story = { args: { variant: "check" } };

export const CheckChecked: Story = {
  args: { variant: "check", defaultChecked: true },
};

// Figma의 Size x Check x State 매트릭스(checkbox__label)와 비교하기 위한 전체 보기
export const Matrix: Story = {
  render: () => (
    <div className="flex flex-col gap-6">
      {sizes.map((size) => (
        <div className="flex flex-col gap-4" key={size}>
          {[
            { key: "off", props: {} },
            { key: "on", props: { defaultChecked: true } },
            { key: "indeterminate", props: { indeterminate: true } },
          ].map(({ key, props }) => (
            <div className="flex items-center gap-8" key={key}>
              <Checkbox size={size} {...props}>
                체크박스
              </Checkbox>
              <Checkbox disabled size={size} {...props}>
                체크박스
              </Checkbox>
            </div>
          ))}
        </div>
      ))}
    </div>
  ),
};

// 세로로 쌓아 라벨이 컨테이너 폭만큼 늘어나도 표시가 박스 위에 그려져야 한다 (회귀 방지)
export const Stacked: Story = {
  render: () => (
    <div className="flex w-80 flex-col gap-4">
      <Checkbox defaultChecked>체크박스</Checkbox>
      <Checkbox indeterminate>체크박스</Checkbox>
      <Checkbox defaultChecked variant="check">
        체크박스
      </Checkbox>
    </div>
  ),
};

// 박스 없는 형태: 선택 안 됨(연한 회색)과 선택됨(보라색). indeterminate는 정의가 없다.
export const CheckMatrix: Story = {
  render: () => (
    <div className="flex flex-col gap-6">
      {sizes.map((size) => (
        <div className="flex items-center gap-8" key={size}>
          <Checkbox size={size} variant="check">
            체크박스
          </Checkbox>
          <Checkbox defaultChecked size={size} variant="check">
            체크박스
          </Checkbox>
          <Checkbox disabled size={size} variant="check">
            체크박스
          </Checkbox>
        </div>
      ))}
    </div>
  ),
};
