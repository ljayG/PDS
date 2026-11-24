import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { TagButton, TagSorting } from "./tag";
import type { TagSize } from "./tag";

const sizes: TagSize[] = ["large", "medium", "small"];

const meta: Meta<typeof TagSorting> = {
  title: "Data Display/Tag",
  component: TagSorting,
};

export default meta;

type Story = StoryObj<typeof TagSorting>;

const noop = (): void => undefined;

export const Sorting: Story = {
  render: () => (
    <div className="flex flex-col items-start gap-4">
      {sizes.map((size) => (
        <div className="flex items-center gap-2" key={size}>
          <TagSorting onClick={noop} onDelete={noop} size={size}>
            sorting-tag
          </TagSorting>
          <TagSorting onClick={noop} size={size}>
            삭제 없음
          </TagSorting>
          <TagSorting size={size}>표시만</TagSorting>
        </div>
      ))}
    </div>
  ),
};

export const Button: Story = {
  render: () => (
    <div className="flex flex-col items-start gap-4">
      {sizes.map((size) => (
        <TagButton key={size} size={size}>
          #tag-button
        </TagButton>
      ))}
    </div>
  ),
};

// Figma 샘플(11365:1794): 추천 태그, 줄바꿈 gap 8px
export const RecommendedSample: Story = {
  render: () => (
    <div className="flex w-87.5 flex-col gap-4">
      <span className="text-heading-xsmall font-semibold text-text-basic">추천 태그</span>
      <div className="flex flex-wrap gap-2">
        {[
          "#삼성전자",
          "#애플",
          "#코스피",
          "#연금저축",
          "#ISA",
          "#ETF",
          "#배당주",
          "#금리",
          "#환율",
          "#리포트",
          "#뉴스",
        ].map((tag) => (
          <TagButton key={tag}>{tag}</TagButton>
        ))}
      </div>
    </div>
  ),
};

// Figma 샘플(11365:1783): 최근 검색어. 글자를 누르면 다시 검색, x를 누르면 지운다.
export const RecentSample: Story = {
  render: function Render() {
    const [keywords, setKeywords] = useState(["카드 발급 조건", "적금 금리", "환율", "연금저축", "ISA"]);
    return (
      <div className="flex w-87.5 flex-col gap-4">
        <span className="text-heading-small font-semibold text-text-basic">최근 검색어</span>
        <div className="flex flex-wrap gap-2">
          {keywords.map((keyword) => (
            <TagSorting
              key={keyword}
              onClick={noop}
              onDelete={() => {
                setKeywords((list) => list.filter((item) => item !== keyword));
              }}
            >
              {keyword}
            </TagSorting>
          ))}
        </div>
      </div>
    );
  },
};
