import type { Meta, StoryObj } from "@storybook/vue3-vite";
import { Badge } from "./badge";
import type { BadgeColor, BadgeLabelType, BadgeSize } from "./badge";

// React 스토리(packages/ui/src/badge.stories.tsx)와 같은 구성이다.
const types: BadgeLabelType[] = ["outline", "solid", "solid-pastel"];
const colors: BadgeColor[] = ["primary", "secondary", "tertiary", "point", "danger", "warning", "success", "info"];
const sizes: BadgeSize[] = ["large", "medium"];

// 라벨 글자는 slot이라 text arg로 받아 slot에 넣는다. v-bind="args"로 넘기면 text가 span 속성으로 붙는다.
interface LabelArgs {
  type: BadgeLabelType;
  color: BadgeColor;
  size: BadgeSize;
  text: string;
}

const meta: Meta<LabelArgs> = {
  title: "Data Display/Badge",
  args: {
    type: "solid-pastel",
    color: "primary",
    size: "medium",
    text: "Label",
  },
  argTypes: {
    type: { control: { type: "radio" }, options: types },
    color: { control: { type: "select" }, options: colors },
    size: { control: { type: "radio" }, options: sizes },
  },
  render: (args) => ({
    components: { Badge },
    setup: () => ({ args }),
    template: '<Badge :type="args.type" :color="args.color" :size="args.size">{{ args.text }}</Badge>',
  }),
};

export default meta;

type Story = StoryObj<LabelArgs>;

export const Default: Story = {};

// Figma Badge__labeling 세트처럼 type별로 8가지 색을 나란히 본다. warning solid만 글자를 어둡게 했다.
export const Colors: Story = {
  render: () => ({
    components: { Badge },
    setup: () => ({ types, colors, sizes }),
    template: `
      <div class="flex flex-col gap-4">
        <template v-for="size in sizes" :key="size">
          <div v-for="type in types" :key="size + type" class="flex flex-wrap items-center gap-2">
            <Badge v-for="color in colors" :key="color" :color="color" :size="size" :type="type">Label</Badge>
          </div>
        </template>
      </div>
    `,
  }),
};

const bellIcon = `
  <svg aria-hidden="true" class="size-6 text-icon-gray" fill="none" stroke="currentColor" stroke-width="1.6" viewBox="0 0 24 24">
    <path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15L6 16Z" />
    <path d="M10 20.5a2 2 0 0 0 4 0" />
  </svg>
`;

// 알림 배지: 점, 숫자(99를 넘으면 +99), N. 보이는 표시 대신 label을 읽는다.
export const Alert: Story = {
  render: () => ({
    components: { Badge },
    template: `
      <div class="flex flex-col gap-6">
        <div class="flex items-center gap-4">
          <Badge label="새 기능" type="dot" />
          <Badge :count="3" label="읽지 않은 알림 3개" type="count" />
          <Badge :count="12" label="읽지 않은 알림 12개" type="count" />
          <Badge :count="120" label="읽지 않은 알림 120개" type="count" />
          <Badge label="새 메시지" type="status" />
        </div>
        <div class="flex items-center gap-6">
          <span class="relative inline-flex">
            ${bellIcon}
            <Badge class="absolute right-0 bottom-0.5" label="새 알림" type="dot" />
          </span>
          <span class="relative inline-flex">
            ${bellIcon}
            <Badge class="absolute -top-2 -right-3" :count="8" label="읽지 않은 알림 8개" type="count" />
          </span>
        </div>
      </div>
    `,
  }),
};

// Figma 샘플(11389:87351): 제목 옆 라벨 배지(간격 8)
export const WithTitle: Story = {
  render: () => ({
    components: { Badge },
    template: `
      <div class="flex w-87.5 items-center gap-2">
        <span class="text-body-medium font-semibold text-text-basic">List-title</span>
        <Badge type="solid">인기</Badge>
        <Badge color="point" type="solid">신규</Badge>
      </div>
    `,
  }),
};
