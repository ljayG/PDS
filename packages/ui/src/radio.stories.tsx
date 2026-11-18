import type { Meta, StoryObj } from "@storybook/react";
import { Radio } from "./radio";
import type { RadioSize } from "./radio";

const sizes: RadioSize[] = ["large", "medium"];

const meta: Meta<typeof Radio> = {
  title: "Selection/Radio",
  component: Radio,
  args: {
    children: "라디오버튼",
    size: "large",
  },
  argTypes: {
    size: { control: { type: "radio" }, options: sizes },
    checked: { control: { type: "boolean" } },
    disabled: { control: { type: "boolean" } },
  },
};

export default meta;

type Story = StoryObj<typeof Radio>;

export const Default: Story = {};

export const Checked: Story = { args: { defaultChecked: true } };

export const Disabled: Story = { args: { disabled: true } };

// 같은 name의 라디오는 하나만 선택된다 (Tab으로 그룹에 들어가 방향키로 이동)
export const Group: Story = {
  render: (args) => (
    <div className="flex flex-col gap-4" role="radiogroup">
      {["신용카드", "간편결제", "계좌이체"].map((label, index) => (
        <Radio
          defaultChecked={index === 0}
          key={label}
          name="payment"
          size={args.size}
          value={label}
        >
          {label}
        </Radio>
      ))}
    </div>
  ),
};

// Figma의 Size x Check x State 매트릭스(radio_button)와 비교하기 위한 전체 보기
export const Matrix: Story = {
  render: () => (
    <div className="flex flex-col gap-6">
      {sizes.map((size) => (
        <div className="flex flex-col gap-4" key={size}>
          {[false, true].map((checked) => (
            <div className="flex items-center gap-8" key={String(checked)}>
              <Radio defaultChecked={checked} name={`a-${size}-${checked}`} size={size}>
                라디오버튼
              </Radio>
              <Radio
                defaultChecked={checked}
                disabled
                name={`b-${size}-${checked}`}
                size={size}
              >
                라디오버튼
              </Radio>
            </div>
          ))}
        </div>
      ))}
    </div>
  ),
};

// 라벨 없이 단독으로 쓰는 형태 (Figma radio_button__item). 접근 가능한 이름(aria-label)이 필수다.
export const Standalone: Story = {
  render: (args) => <Radio aria-label="결제 수단" size={args.size} />,
};

// Figma radio_button__item의 Size x Check x State 매트릭스를 단독으로 보여 준다.
// 단독이면 위아래 여백이 없어 large 24px, medium 20px 그대로다.
export const StandaloneMatrix: Story = {
  render: () => (
    <div className="flex flex-col gap-6">
      {sizes.map((size) => (
        <div className="flex flex-col gap-4" key={size}>
          {[false, true].map((checked) => (
            <div className="flex items-center gap-8" key={String(checked)}>
              <Radio
                aria-label="라디오버튼"
                defaultChecked={checked}
                name={`a-${size}-${checked}`}
                size={size}
              />
              <Radio
                aria-label="라디오버튼"
                defaultChecked={checked}
                disabled
                name={`b-${size}-${checked}`}
                size={size}
              />
            </div>
          ))}
        </div>
      ))}
    </div>
  ),
};
