import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import {
  documentFill,
  ellipsisHorizontal,
  heartFill,
  homeFill,
  inquiryFill,
} from "@acme/icons";
import { BottomTabBar, BottomTabLink } from "./bottom-tab-bar";

const meta: Meta<typeof BottomTabBar> = {
  title: "Navigation/BottomTabBar",
  component: BottomTabBar,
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

type Story = StoryObj<typeof BottomTabBar>;

// Figma 샘플의 메뉴 5개(홈, 마이, 투데이, 안내, 더보기).
const menus = [
  { value: "home", label: "홈", icon: homeFill },
  { value: "my", label: "마이", icon: heartFill },
  { value: "today", label: "투데이", icon: documentFill },
  { value: "guide", label: "안내", icon: inquiryFill },
  { value: "more", label: "더보기", icon: ellipsisHorizontal },
];

// 스토리에서는 실제로 이동하지 않도록 기본 동작을 막고 current만 바꾼다.
function Bar({ count = 5 }: { count?: number }): React.JSX.Element {
  const [current, setCurrent] = useState("home");
  return (
    <BottomTabBar aria-label="주 메뉴">
      {menus.slice(0, count).map((item) => (
        <BottomTabLink
          current={item.value === current}
          href={`#${item.value}`}
          icon={item.icon}
          key={item.value}
          onClick={(event) => {
            event.preventDefault();
            setCurrent(item.value);
          }}
        >
          {item.label}
        </BottomTabLink>
      ))}
    </BottomTabBar>
  );
}

// 메뉴 5개(Figma 최대 개수). 누르면 선택이 바뀐다.
export const Default: Story = {
  render: () => <Bar />,
};

// 메뉴 3개(Figma 가이드 최소 개수). 폭을 똑같이 나눈다.
export const ThreeItems: Story = {
  render: () => <Bar count={3} />,
};

// 화면 하단 고정 배치 예시(Figma 샘플 390x844). 실제 화면에서는 className="fixed inset-x-0 bottom-0"처럼 준다.
export const InScreen: Story = {
  render: () => (
    <div className="relative h-150 overflow-hidden border border-border-neutral-light">
      <div className="flex flex-col gap-5 p-5 pb-24">
        <div className="h-40 rounded-large bg-surface-neutral-subtler" />
        <div className="h-40 rounded-large bg-surface-neutral-subtler" />
      </div>
      <div className="absolute inset-x-0 bottom-0">
        <Bar />
      </div>
    </div>
  ),
};
