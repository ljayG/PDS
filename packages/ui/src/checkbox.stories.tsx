import type { Meta, StoryObj } from "@storybook/react";
import { Checkbox } from "./checkbox";
import type { CheckboxSize } from "./checkbox";

const sizes: CheckboxSize[] = ["large", "medium"];

const meta: Meta<typeof Checkbox> = {
  title: "Checkbox",
  component: Checkbox,
  args: {
    children: "체크박스",
    size: "large",
  },
  argTypes: {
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
