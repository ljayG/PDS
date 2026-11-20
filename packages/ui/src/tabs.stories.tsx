import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { Tab, TabLink, TabList, TabNav, TabPanel, Tabs } from "./tabs";

const meta: Meta<typeof Tabs> = {
  title: "Navigation/Tabs",
  component: Tabs,
  // 문서에 TabList(sticky, stickyTop 등)와 다른 조각의 props 표도 보이게 한다.
  // Storybook 타입은 subcomponents의 props를 unknown으로 받아, 그대로 넣으면 타입 오류가 나서 바꿔 넣는다.
  subcomponents: { TabList, Tab, TabPanel, TabNav, TabLink } as Record<string, React.ComponentType<unknown>>,
};

export default meta;

type Story = StoryObj<typeof Tabs>;

// 넘치는 탭(Figma 샘플 Primary inline 11359:87150처럼 7개).
const categories = [
  { value: "all", label: "전체" },
  { value: "deposit", label: "입출금" },
  { value: "saving", label: "예적금" },
  { value: "loan", label: "대출" },
  { value: "fund", label: "펀드" },
  { value: "foreign", label: "외화" },
  { value: "pension", label: "연금" },
];

// Figma 가이드 예시: 계좌 상세의 거래 내역/상품 정보/수익률.
const sections = [
  { value: "history", label: "거래 내역" },
  { value: "info", label: "상품 정보" },
  { value: "yield", label: "수익률" },
];

function Panel({ children }: { children: React.ReactNode }): React.JSX.Element {
  return <p className="py-4 text-body-medium text-text-subtle">{children}</p>;
}

// primary: 아래 선으로 선택 표시. 넘치면 가로로 넘기고 끝에 스크롤 버튼이 보인다.
export const Primary: Story = {
  render: () => (
    <Tabs className="w-87.5" defaultValue="all">
      <TabList aria-label="상품 종류">
        {categories.map((item) => (
          <Tab key={item.value} value={item.value}>
            {item.label}
          </Tab>
        ))}
      </TabList>
      {categories.map((item) => (
        <TabPanel key={item.value} value={item.value}>
          <Panel>{item.label} 상품 목록</Panel>
        </TabPanel>
      ))}
    </Tabs>
  ),
};

// secondary: pill 배경으로 선택 표시.
export const Secondary: Story = {
  render: () => (
    <div className="flex w-87.5 flex-col gap-10">
      {[
        { key: "sections", label: "계좌 상세", items: sections },
        { key: "categories", label: "상품 종류", items: categories },
      ].map(({ key, label, items }) => (
        <Tabs defaultValue={items[0]?.value ?? ""} key={key} type="secondary">
          <TabList aria-label={label}>
            {items.map((item) => (
              <Tab key={item.value} value={item.value}>
                {item.label}
              </Tab>
            ))}
          </TabList>
          {items.map((item) => (
            <TabPanel key={item.value} value={item.value}>
              <Panel>{item.label}</Panel>
            </TabPanel>
          ))}
        </Tabs>
      ))}
    </div>
  ),
};

// fill(Figma 샘플 Primary block 11359:87160): 탭이 폭을 똑같이 나누고 primary도 글자 16px.
export const Fill: Story = {
  render: () => (
    <div className="flex w-87.5 flex-col gap-10">
      <Tabs defaultValue="history" layout="fill">
        <TabList aria-label="계좌 상세">
          {sections.slice(0, 2).map((item) => (
            <Tab key={item.value} value={item.value}>
              {item.label}
            </Tab>
          ))}
        </TabList>
        {sections.slice(0, 2).map((item) => (
          <TabPanel key={item.value} value={item.value}>
            <Panel>{item.label}</Panel>
          </TabPanel>
        ))}
      </Tabs>
      <Tabs defaultValue="history" layout="fill" type="secondary">
        <TabList aria-label="계좌 상세">
          {sections.map((item) => (
            <Tab key={item.value} value={item.value}>
              {item.label}
            </Tab>
          ))}
        </TabList>
        {sections.map((item) => (
          <TabPanel key={item.value} value={item.value}>
            <Panel>{item.label}</Panel>
          </TabPanel>
        ))}
      </Tabs>
    </div>
  ),
};

// 제어: 선택 값을 밖에서 관리한다.
export const Controlled: Story = {
  render: function Render() {
    const [value, setValue] = useState("info");
    return (
      <div className="flex w-87.5 flex-col gap-4">
        <Tabs onChange={setValue} value={value}>
          <TabList aria-label="계좌 상세">
            {sections.map((item) => (
              <Tab key={item.value} value={item.value}>
                {item.label}
              </Tab>
            ))}
          </TabList>
          {sections.map((item) => (
            <TabPanel key={item.value} value={item.value}>
              <Panel>{item.label}</Panel>
            </TabPanel>
          ))}
        </Tabs>
        <p className="text-body-small text-text-subtle">선택: {value}</p>
      </div>
    );
  },
};

// sticky: TabList에 주면 탭 줄이 스크롤로 위에 닿을 때 고정된다(stickyTop으로 위치 조정). Tabs가 보이는 동안만 고정된다.
// 여기서는 높이를 정한 상자 안에서 스크롤한다. 페이지 스크롤과 고정 헤더 아래 예시는 Samples/Sticky에 있다.
// 탭 아래 여백(pb-4)은 고정된 배경 안에 들어가 고정된 뒤에도 유지된다.
export const Sticky: Story = {
  render: () => (
    <div className="h-96 w-87.5 overflow-y-auto">
      <p className="py-6 text-body-medium text-text-subtle">아래로 스크롤하면 탭이 상자 위에 고정됩니다.</p>
      <Tabs defaultValue="all">
        <TabList aria-label="상품 종류" className="pb-4" sticky>
          {categories.map((item) => (
            <Tab key={item.value} value={item.value}>
              {item.label}
            </Tab>
          ))}
        </TabList>
        {categories.map((item) => (
          <TabPanel key={item.value} value={item.value}>
            {Array.from({ length: 12 }, (_, i) => (
              <Panel key={i}>
                {item.label} 상품 {i + 1}
              </Panel>
            ))}
          </TabPanel>
        ))}
      </Tabs>
    </div>
  ),
};

// 링크식(TabNav + TabLink): 탭 모양의 페이지 이동 내비게이션. 현재 페이지는 current로 표시한다.
// 스토리에서는 실제로 이동하지 않도록 기본 동작을 막고 current만 바꾼다.
export const Links: Story = {
  render: function Render() {
    const [current, setCurrent] = useState("all");
    return (
      <div className="flex w-87.5 flex-col gap-10">
        {(["primary", "secondary"] as const).map((type) => (
          <TabNav aria-label={`상품 메뉴 (${type})`} key={type} type={type}>
            {categories.map((item) => (
              <TabLink
                current={item.value === current}
                href={`#${item.value}`}
                key={item.value}
                onClick={(event) => {
                  event.preventDefault();
                  setCurrent(item.value);
                }}
              >
                {item.label}
              </TabLink>
            ))}
          </TabNav>
        ))}
      </div>
    );
  },
};
