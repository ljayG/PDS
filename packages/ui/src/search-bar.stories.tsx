import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { SearchBar, type SearchBarSize } from "./search-bar";

const sizes: SearchBarSize[] = ["xlarge", "large", "medium", "small"];

const meta: Meta<typeof SearchBar> = {
  title: "Inputs/SearchBar",
  component: SearchBar,
  args: { "aria-label": "검색", size: "large" },
  argTypes: {
    size: { control: { type: "radio" }, options: sizes },
    appearance: { control: { type: "radio" }, options: ["line", "fill"] },
    disabled: { control: { type: "boolean" } },
  },
  // Figma 샘플 폭(350). 아래에 제안 목록이 펼쳐질 공간을 둔다.
  decorators: [
    (Story) => (
      <div className="h-96 w-87.5">
        <Story />
      </div>
    ),
  ],
};

export default meta;

type Story = StoryObj<typeof SearchBar>;

// 돋보기를 누르거나 Enter를 치면 onSearch가 불린다(Actions 패널).
export const Default: Story = {};

// 밑줄형. 화면 상단(앱바 자리)에 전폭으로 쓴다.
export const XLarge: Story = { args: { size: "xlarge" } };

// 채운 박스(Figma Top app bar 검색창). 평소 회색 배경에 테두리가 없고, 포커스·오류는 line과 같다.
export const Fill: Story = { args: { appearance: "fill", size: "medium" } };

export const Info: Story = { args: { info: "메시지를 입력해 주세요" } };

export const Error: Story = {
  args: { defaultValue: "검색어 입력", error: "오류가 있는 경우 입력해주세요" },
};

export const Success: Story = { args: { defaultValue: "검색어 입력", success: "확인되었습니다" } };

export const Disabled: Story = { args: { disabled: true } };

const products = ["적금", "정기예금", "주택청약", "청년도약계좌", "신용카드", "체크카드", "자동차보험"];

function SuggestionsDemo({ size }: { size?: SearchBarSize }): React.JSX.Element {
  const [query, setQuery] = useState("");
  const [searched, setSearched] = useState("");
  // 거르는 것은 쓰는 쪽이 한다. 여기서는 입력이 포함된 상품명을 보여준다.
  const suggestions = query ? products.filter((product) => product.includes(query)) : products.slice(0, 3);
  return (
    <div className="flex flex-col gap-4">
      <SearchBar
        aria-label="상품 검색"
        onChange={(event) => {
          setQuery(event.target.value);
        }}
        onSearch={setSearched}
        size={size}
        suggestions={suggestions}
        value={query}
      />
      <p className="text-body-small text-text-subtle">검색한 값: {searched || "없음"}</p>
    </div>
  );
}

// 포커스하면 제안 목록이 열린다. 화살표로 고르고 Enter/클릭이면 그 검색어로 검색한다.
export const WithSuggestions: Story = {
  render: (args) => <SuggestionsDemo size={args.size} />,
};

// Figma의 Size x State 매트릭스(search_bar)와 비교하기 위한 전체 보기. focused는 직접 클릭해서 확인한다.
export const Matrix: Story = {
  decorators: [],
  render: () => (
    <div className="flex flex-col gap-8">
      {sizes.map((size) => (
        <div className="grid grid-cols-[repeat(4,16rem)] gap-6" key={size}>
          <SearchBar aria-label="검색" size={size} />
          <SearchBar aria-label="검색" defaultValue="검색어 입력" info="메시지를 입력해 주세요" size={size} />
          <SearchBar aria-label="검색" defaultValue="검색어 입력" size={size} success="확인되었습니다" />
          <SearchBar
            aria-label="검색"
            defaultValue="검색어 입력"
            error="오류가 있는 경우 입력해주세요"
            size={size}
          />
        </div>
      ))}
    </div>
  ),
};
