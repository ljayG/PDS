import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { Button } from "./button";
import { Pagination } from "./pagination";
import type { PaginationType } from "./pagination";

const meta: Meta<typeof Pagination> = {
  title: "Navigation/Pagination",
  component: Pagination,
  args: { type: "number", page: 1, totalPages: 99 },
  argTypes: {
    type: { control: { type: "radio" }, options: ["number", "number-simple", "number-button", "select"] },
  },
};

export default meta;

type Story = StoryObj<typeof Pagination>;

// 누르면 페이지가 바뀌도록 상태를 둔다. Controls의 page는 처음 값으로만 쓴다.
function Controlled({
  type,
  initialPage,
  totalPages,
}: {
  type: PaginationType;
  initialPage: number;
  totalPages: number;
}): React.JSX.Element {
  const [page, setPage] = useState(initialPage);
  return (
    <div className="flex w-87.5 flex-col items-center gap-3">
      <Pagination onPageChange={setPage} page={page} totalPages={totalPages} type={type} />
      <p className="text-body-small text-text-subtle">
        {page} / {totalPages}
      </p>
    </div>
  );
}

export const OnlyNumber: Story = {
  render: (args) => (
    <Controlled initialPage={args.page} key={args.page} totalPages={args.totalPages} type={args.type ?? "number"} />
  ),
};

// 마지막 페이지와 … 없이 연속 번호 5개만(Figma 밖의 추가 유형).
export const NumberSimple: Story = {
  args: { type: "number-simple" },
  render: OnlyNumber.render,
};

export const NumberButton: Story = {
  args: { type: "number-button" },
  render: OnlyNumber.render,
};

export const PageSelect: Story = {
  args: { type: "select", totalPages: 24 },
  render: OnlyNumber.render,
};

// 말줄임 규칙 확인용. 현재 페이지가 처음, 가운데, 끝일 때와 페이지가 적을 때.
export const Truncation: Story = {
  render: () => (
    <div className="flex w-87.5 flex-col items-center gap-6">
      {(["number", "number-simple", "number-button"] as const).map((type) =>
        [1, 4, 50, 95, 99].map((page) => (
          <Pagination key={`${type}-${page}`} onPageChange={() => undefined} page={page} totalPages={99} type={type} />
        )),
      )}
      <Pagination onPageChange={() => undefined} page={2} totalPages={4} />
    </div>
  ),
};

// Figma load more(더보기)는 Pagination이 아니라 Button(tertiary, small)으로 만든다.
export const LoadMore: Story = {
  render: () => {
    function Demo(): React.JSX.Element {
      const total = 100;
      const [count, setCount] = useState(20);
      return (
        <div className="flex w-87.5 justify-center">
          {count < total ? (
            <Button
              onClick={() => {
                setCount((c) => Math.min(c + 20, total));
              }}
              size="small"
              variant="tertiary"
            >
              더보기({count}/{total})
            </Button>
          ) : null}
        </div>
      );
    }
    return <Demo />;
  },
};
