import type { Meta, StoryObj } from "@storybook/react";
import { Toggle } from "./toggle";
import type { ToggleSize } from "./toggle";

const sizes: ToggleSize[] = ["large", "medium", "small"];

const meta: Meta<typeof Toggle> = {
  title: "Selection/Toggle",
  component: Toggle,
  args: {
    children: "스위치",
    size: "large",
  },
  argTypes: {
    size: { control: { type: "radio" }, options: sizes },
    checked: { control: { type: "boolean" } },
    disabled: { control: { type: "boolean" } },
  },
};

export default meta;

type Story = StoryObj<typeof Toggle>;

export const Default: Story = {};

export const Checked: Story = { args: { defaultChecked: true } };

export const Disabled: Story = { args: { disabled: true } };

// 켜졌을 때 체크 아이콘을 표시한다 (medium, small만)
export const WithIcon: Story = {
  args: { icon: true, size: "medium", defaultChecked: true },
};

// 라벨 없이 단독으로 쓰는 형태. 접근 가능한 이름(aria-label)이 필수다.
export const Standalone: Story = {
  render: (args) => <Toggle aria-label="알림 받기" size={args.size} />,
};

// Figma Toggle의 Select x Type x Size x State 매트릭스와 비교하기 위한 전체 보기
export const Matrix: Story = {
  render: () => (
    <div className="flex flex-col gap-6">
      {sizes.map((size) => (
        <div className="flex flex-col gap-4" key={size}>
          {[false, true].map((checked) => (
            <div className="flex items-center gap-8" key={String(checked)}>
              <Toggle defaultChecked={checked} size={size}>
                스위치
              </Toggle>
              <Toggle defaultChecked={checked} disabled size={size}>
                스위치
              </Toggle>
            </div>
          ))}
        </div>
      ))}
      {(["medium", "small"] as const).map((size) => (
        <div className="flex flex-col gap-4" key={`icon-${size}`}>
          {[false, true].map((checked) => (
            <div className="flex items-center gap-8" key={String(checked)}>
              <Toggle defaultChecked={checked} icon size={size}>
                스위치
              </Toggle>
              <Toggle defaultChecked={checked} disabled icon size={size}>
                스위치
              </Toggle>
            </div>
          ))}
        </div>
      ))}
    </div>
  ),
};
