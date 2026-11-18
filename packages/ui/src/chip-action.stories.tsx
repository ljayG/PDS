import type { Meta, StoryObj } from "@storybook/react";
import { ChipAction } from "./chip-action";
import type { ChipActionSize } from "./chip-action";

const sizes: ChipActionSize[] = ["medium", "small"];

const meta: Meta<typeof ChipAction> = {
  title: "Actions/ChipAction",
  component: ChipAction,
  args: { children: "칩버튼", size: "medium" },
  argTypes: {
    size: { control: { type: "radio" }, options: sizes },
    disabled: { control: { type: "boolean" } },
  },
};

export default meta;

type Story = StoryObj<typeof ChipAction>;

export const Default: Story = {};

export const Disabled: Story = { args: { disabled: true } };

// Figma 샘플(11364:52570): 기간 설정 입력 아래 균등 분할
export const Sample: Story = {
  render: () => (
    <div className="flex w-87.5 flex-col gap-6">
      {sizes.map((size) => (
        <div className="flex gap-2" key={size}>
          {["24개월", "60개월", "120개월", "240개월"].map((label) => (
            <ChipAction className="flex-1" key={label} size={size}>
              {label}
            </ChipAction>
          ))}
        </div>
      ))}
    </div>
  ),
};
