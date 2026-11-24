import type { Meta, StoryObj } from "@storybook/react";
import { Tab, TabList, TabPanel, Tabs } from "./tabs";
import { TagSorting } from "./tag";
import { TagList } from "./tag-list";
import { TopAppBar } from "./top-app-bar";

// 페이지 중간의 Tabs, TagList가 스크롤로 위에 닿으면 고정되는 예시(sticky prop). Figma에는 sticky 정의가 없다.
// 화면 폭을 채우는 페이지라 PC 폭과 모바일 폭(375 등)에서 모두 확인할 수 있다.
// TagList는 펼친 채로 시작한다. 고정되기 전에는 스크롤해도 그대로이고, 고정된 채로 스크롤하면 닫힌다.
// 탭, 태그 목록과 아래 본문 사이 여백은 16(Figma Tag 샘플의 요소 간격)이다. Figma에 둘을 함께 쓴 화면은 없다.
// 여백은 className(pb-4, py-4)으로 주어 고정된 배경 안에 들어가므로 고정된 뒤에도 유지된다.
const meta: Meta = {
  title: "Samples/Sticky",
  parameters: { layout: "fullscreen" },
};

export default meta;

type Story = StoryObj;

const categories = [
  { value: "all", label: "전체" },
  { value: "deposit", label: "입출금" },
  { value: "saving", label: "예적금" },
  { value: "loan", label: "대출" },
  { value: "fund", label: "펀드" },
  { value: "foreign", label: "외화" },
  { value: "pension", label: "연금" },
];

// PC 폭에서도 한 줄을 넘치도록 넉넉히 둔다(한 줄에 들어가면 펼침 버튼이 없다).
const keywords = [
  "카드 발급 조건",
  "적금 금리",
  "환율",
  "연금저축",
  "ISA",
  "ETF",
  "배당주",
  "주택청약",
  "청년도약계좌",
  "해외주식",
  "신용대출 금리",
  "체크카드 혜택",
  "자동차보험",
  "실손보험",
  "금 시세",
  "달러 예금",
  "퇴직연금",
  "채권",
  "공모주",
  "적립식 펀드",
];

// 스크롤할 만큼 긴 본문.
function Rows({ label, count = 20 }: { label: string; count?: number }): React.JSX.Element {
  return (
    <ul>
      {Array.from({ length: count }, (_, i) => (
        <li className="border-b border-border-neutral-light py-4 text-body-medium text-text-basic" key={i}>
          {label} {i + 1}
        </li>
      ))}
    </ul>
  );
}

// 탭 위에 놓인 페이지 앞부분. 이만큼 스크롤하면 탭이 위에 닿는다.
function Intro(): React.JSX.Element {
  return (
    <section className="py-6">
      <h1 className="text-heading-small font-semibold text-text-basic">상품 찾기</h1>
      <p className="mt-2 text-body-medium text-text-subtle">
        아래로 스크롤하면 탭(태그 목록)이 화면 위에 닿아 고정됩니다.
      </p>
      <div className="mt-4 h-60 rounded-small bg-surface-neutral-subtler" />
    </section>
  );
}

// TabList가 위에 닿으면 고정된다. Tabs(패널 포함)가 보이는 동안만 고정된다.
export const TabsSticky: Story = {
  render: () => (
    <div className="px-5">
      <Intro />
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
            <Rows label={`${item.label} 상품`} />
          </TabPanel>
        ))}
      </Tabs>
      <p className="py-10 text-body-medium text-text-subtle">탭 영역이 끝나면 고정도 풀립니다.</p>
    </div>
  ),
};

// 펼친 TagList. 고정되기 전에는 펼친 채로 올라오고, 고정된 채로 스크롤하면 닫힌다.
export const TagListSticky: Story = {
  render: () => (
    <div className="px-5">
      <Intro />
      <section>
        <h2 className="py-2 text-heading-xsmall font-semibold text-text-basic">최근 검색어</h2>
        <TagList className="py-4" defaultExpanded sticky>
          {keywords.map((item) => (
            <TagSorting key={item} onClick={() => undefined} onDelete={() => undefined}>
              {item}
            </TagSorting>
          ))}
        </TagList>
        <Rows count={30} label="검색 결과" />
      </section>
    </div>
  ),
};

// 고정 헤더(sticky TopAppBar, 높이 64) 아래에 붙는 경우. stickyTop에 헤더 높이를 준다.
// 태그 목록은 탭(48)과 탭 아래 여백(16) 밑인 128에 고정한다.
export const UnderTopAppBar: Story = {
  render: () => (
    <div>
      <TopAppBar className="sticky top-0 z-20" onBack={() => undefined} title="상품 찾기" type="basic" />
      <div className="px-5">
        <Intro />
        <Tabs defaultValue="all">
          <TabList aria-label="상품 종류" className="pb-4" sticky stickyTop={64}>
            {categories.map((item) => (
              <Tab key={item.value} value={item.value}>
                {item.label}
              </Tab>
            ))}
          </TabList>
          <TabPanel value="all">
            <TagList className="pb-4" defaultExpanded sticky stickyTop={128}>
              {keywords.map((item) => (
                <TagSorting key={item} onClick={() => undefined} onDelete={() => undefined}>
                  {item}
                </TagSorting>
              ))}
            </TagList>
            <Rows count={30} label="전체 상품" />
          </TabPanel>
          {categories.slice(1).map((item) => (
            <TabPanel key={item.value} value={item.value}>
              <Rows label={`${item.label} 상품`} />
            </TabPanel>
          ))}
        </Tabs>
      </div>
    </div>
  ),
};
