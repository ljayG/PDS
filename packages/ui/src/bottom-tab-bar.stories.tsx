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
function Bar({ count = 5, fixed = false }: { count?: number; fixed?: boolean }): React.JSX.Element {
  const [current, setCurrent] = useState("home");
  return (
    <BottomTabBar aria-label="주 메뉴" fixed={fixed}>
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

// 메뉴 5개(Figma 최대 개수). 누르면 선택이 바뀐다. 스토리 안에서 보이도록 fixed={false}로 둔다.
export const Default: Story = {
  render: () => <Bar />,
};

// 메뉴 3개(Figma 가이드 최소 개수). 폭을 똑같이 나눈다.
export const ThreeItems: Story = {
  render: () => <Bar count={3} />,
};

// 기본값(하단 고정) 예시. 바깥 틀에 transform을 주어 fixed가 화면 대신 이 틀(390x600)의 하단에 붙게 했다.
// 본문을 스크롤해도 바는 그대로이고, 본문 아래 여백(pb-18, 바 높이)으로 마지막 내용이 가려지지 않는다.
export const InScreen: Story = {
  render: () => (
    <div className="h-150 transform-gpu overflow-hidden border border-border-neutral-light">
      <div className="flex h-full flex-col gap-5 overflow-y-auto p-5 pb-18">
        {["1", "2", "3", "4"].map((key) => (
          <div className="h-40 shrink-0 rounded-large bg-surface-neutral-subtler" key={key} />
        ))}
      </div>
      <Bar fixed />
    </div>
  ),
};
