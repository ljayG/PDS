import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { TagSorting } from "./tag";
import { TagList } from "./tag-list";

const meta: Meta<typeof TagList> = {
  title: "Data Display/TagList",
  component: TagList,
};

export default meta;

type Story = StoryObj<typeof TagList>;

const keywords = ["카드 발급 조건", "적금 금리", "환율", "연금저축", "ISA", "ETF", "배당주", "tag", "abc", "주택청약"];

function Tags({ items }: { items: string[] }): React.JSX.Element {
  const [list, setList] = useState(items);
  return (
    <TagList>
      {list.map((item) => (
        <TagSorting
          key={item}
          onClick={() => undefined}
          onDelete={() => {
            setList((current) => current.filter((value) => value !== item));
          }}
        >
          {item}
        </TagSorting>
      ))}
    </TagList>
  );
}

// 390px 화면, 좌우 20px 여백(Figma 샘플 폭 350). 넘치면 오른쪽에 펼침 버튼이 나온다.
export const Default: Story = {
  render: () => (
    <div className="w-87.5">
      <Tags items={keywords} />
    </div>
  ),
};

// 한 줄에 다 들어가면 버튼이 없다. 태그를 지워 줄이면 버튼이 사라지는 것도 확인할 수 있다.
export const Fits: Story = {
  render: () => (
    <div className="w-87.5">
      <Tags items={["환율", "ISA", "ETF"]} />
    </div>
  ),
};

export const Expanded: Story = {
  render: () => (
    <div className="w-87.5">
      <TagList defaultExpanded>
        {keywords.map((item) => (
          <TagSorting key={item} onDelete={() => undefined}>
            {item}
          </TagSorting>
        ))}
      </TagList>
    </div>
  ),
};
