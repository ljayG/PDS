import type { Meta, StoryObj } from "@storybook/react";
import { Breadcrumb } from "./breadcrumb";
import type { BreadcrumbItem } from "./breadcrumb";

// 스토리에서는 실제로 이동하지 않도록 기본 동작을 막는다.
const preventDefault: React.MouseEventHandler<HTMLAnchorElement> = (event) => {
  event.preventDefault();
};

const path = (labels: string[]): BreadcrumbItem[] =>
  labels.map((label) => ({ label, href: "#", onClick: preventDefault }));

const meta: Meta<typeof Breadcrumb> = {
  title: "Navigation/Breadcrumb",
  component: Breadcrumb,
  // Figma 샘플 화면 폭(390px)과 좌우 여백 20px에 맞춘다
  decorators: [
    (Story) => (
      <div className="w-97.5 px-5">
        <Story />
      </div>
    ),
  ],
};

export default meta;

type Story = StoryObj<typeof Breadcrumb>;

// Figma Type=up to 4: 홈 + 4단계까지는 모두 보인다.
export const UpTo4: Story = {
  args: { items: path(["홈", "1Depth", "2Depth", "3Depth", "4Depth"]) },
};

// Figma 가이드 시나리오.
export const Scenario: Story = {
  args: { items: path(["홈", "상품", "펀드", "글로벌 성장 펀드"]) },
};

// Figma Type=5 or more: 홈 › … › 현재 페이지. …을 누르면 숨은 경로가 펼쳐진다.
export const FiveOrMore: Story = {
  args: { items: path(["홈", "1Depth", "2Depth", "3Depth", "4Depth", "5Depth"]) },
};
