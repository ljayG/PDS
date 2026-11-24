import type { Meta, StoryObj } from "@storybook/vue3-vite";
import { ref } from "vue";
import { SegmentedControl } from "./segmented-control";

// React 스토리(packages/ui/src/segmented-control.stories.tsx)와 같은 구성이다.
// React의 defaultValue는 스토리 안의 값과 v-model로 만든다.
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
  render: () => ({
    components: { SegmentedControl },
    setup: () => ({ periods, value: ref("day") }),
    template: `
      <div class="w-87.5">
        <SegmentedControl v-model="value" aria-label="차트 기간" :options="periods" />
      </div>
    `,
  }),
};

// Figma 샘플처럼 제목 행 오른쪽에 둔다.
export const Inline: Story = {
  render: () => ({
    components: { SegmentedControl },
    setup: () => ({ views, value: ref("list") }),
    template: `
      <div class="flex w-87.5 items-center justify-between">
        <h2 class="text-heading-xsmall font-semibold text-text-basic">나의 종목</h2>
        <SegmentedControl v-model="value" aria-label="보기 방식" :options="views" type="inline" />
      </div>
    `,
  }),
};

// 선택하면 아래 글자가 바뀐다.
export const Controlled: Story = {
  render: () => ({
    components: { SegmentedControl },
    setup: () => ({ accounts, value: ref("all") }),
    template: `
      <div class="flex w-87.5 flex-col gap-3">
        <SegmentedControl v-model="value" aria-label="계좌 조회" :options="accounts" />
        <p class="text-body-small text-text-subtle">선택: {{ value }}</p>
      </div>
    `,
  }),
};

// Figma 세트처럼 선택, 선택 안 됨, 비활성 항목이 섞인 상태.
export const States: Story = {
  render: () => ({
    components: { SegmentedControl },
    setup: () => ({
      periods,
      options: [
        { value: "1", label: "label" },
        { value: "2", label: "label" },
        { value: "3", label: "label" },
        { value: "4", label: "label", disabled: true },
      ],
      block: ref("1"),
      inline: ref("1"),
      locked: ref("week"),
    }),
    template: `
      <div class="flex w-87.5 flex-col items-start gap-6">
        <SegmentedControl v-model="block" aria-label="block" :options="options" />
        <SegmentedControl v-model="inline" aria-label="inline" :options="options" type="inline" />
        <SegmentedControl v-model="locked" aria-label="전체 비활성" disabled :options="periods" />
      </div>
    `,
  }),
};
