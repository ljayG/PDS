import type { Meta, StoryObj } from "@storybook/react";
import * as icons from "@acme/icons";
import { Icon } from "./icon";

const meta: Meta<typeof Icon> = {
  title: "Data Display/Icon",
  component: Icon,
};

export default meta;

type Story = StoryObj<typeof Icon>;

const { iconSizes, ...data } = icons;
const entries = Object.entries(data);

// @acme/icons의 아이콘 전체(24 기준).
export const Gallery: Story = {
  render: () => (
    <ul className="grid w-87.5 grid-cols-4 gap-4">
      {entries.map(([name, icon]) => (
        <li className="flex flex-col items-center gap-2" key={name}>
          <Icon className="text-icon-gray" icon={icon} size={24} />
          <span className="text-body-xsmall text-text-subtle">{name}</span>
        </li>
      ))}
    </ul>
  ),
};

// Figma 디자인 스타일의 7단계. 그 크기로 따로 그린 원본이 있으면 그것(chevronDown 20/18/16), 없으면 24를 줄여 쓴다.
export const Sizes: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      {(["close", "chevronDown"] as const).map((name) => (
        <div className="flex items-end gap-4" key={name}>
          {iconSizes.map((size) => (
            <div className="flex flex-col items-center gap-1" key={size}>
              <Icon className="text-icon-gray" icon={icons[name]} size={size} />
              <span className="text-body-xsmall text-text-subtle">{size}</span>
            </div>
          ))}
        </div>
      ))}
    </div>
  ),
};

// 색은 currentColor라 글자색 토큰으로 바꾼다. label을 주면 의미 있는 아이콘(role="img")이 된다.
export const ColorAndLabel: Story = {
  render: () => (
    <div className="flex items-center gap-4">
      <Icon className="text-icon-gray" icon={icons.close} size={24} />
      <Icon className="text-icon-primary" icon={icons.close} size={24} />
      <Icon className="text-icon-danger" icon={icons.close} size={24} />
      <Icon className="text-icon-gray" icon={icons.arrowRight} label="다음" size={24} />
    </div>
  ),
};
