import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { SegmentedControl } from "./segmented-control";

const meta: Meta<typeof SegmentedControl> = {
  title: "Selection/SegmentedControl",
  component: SegmentedControl,
};

export default meta;

type Story = StoryObj<typeof SegmentedControl>;

// Figma 가이드 예시: 차트 기간, 계좌 조회, 목록 보기 방식.
const periods = [
  { value: "day", label: "일" },
  { value: "week", label: "주" },
  { value: "month", label: "월" },
];

const accounts = [
  { value: "all", label: "전체 계좌" },
  { value: "hidden", label: "숨긴 계좌" },
];

const views = [
  { value: "list", label: "목록형" },
  { value: "card", label: "카드형" },
];

export const Block: Story = {
  render: () => (
    <div className="w-87.5">
      <SegmentedControl aria-label="차트 기간" defaultValue="day" options={periods} />
    </div>
  ),
};

// Figma 샘플처럼 제목 행 오른쪽에 둔다.
export const Inline: Story = {
  render: () => (
    <div className="flex w-87.5 items-center justify-between">
      <h2 className="text-heading-xsmall font-semibold text-text-basic">나의 종목</h2>
      <SegmentedControl aria-label="보기 방식" defaultValue="list" options={views} type="inline" />
    </div>
  ),
};

// 선택하면 아래 글자가 바뀐다(제어 컴포넌트).
export const Controlled: Story = {
  render: () => {
    function Demo(): React.JSX.Element {
      const [value, setValue] = useState("all");
      return (
        <div className="flex w-87.5 flex-col gap-3">
          <SegmentedControl aria-label="계좌 조회" onChange={setValue} options={accounts} value={value} />
          <p className="text-body-small text-text-subtle">선택: {value}</p>
        </div>
      );
    }
    return <Demo />;
  },
};

// Figma 세트처럼 선택, 선택 안 됨, 비활성 항목이 섞인 상태.
export const States: Story = {
  render: () => {
    const options = [
      { value: "1", label: "label" },
      { value: "2", label: "label" },
      { value: "3", label: "label" },
      { value: "4", label: "label", disabled: true },
    ];
    return (
      <div className="flex w-87.5 flex-col items-start gap-6">
        <SegmentedControl aria-label="block" defaultValue="1" options={options} />
        <SegmentedControl aria-label="inline" defaultValue="1" options={options} type="inline" />
        <SegmentedControl aria-label="전체 비활성" defaultValue="week" disabled options={periods} />
      </div>
    );
  },
};
