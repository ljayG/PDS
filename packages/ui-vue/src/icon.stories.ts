import type { Meta, StoryObj } from "@storybook/vue3-vite";
import * as icons from "@acme/icons";
import { Icon } from "./icon";

// React 스토리(packages/ui/src/icon.stories.tsx)와 같은 구성이다.
const meta: Meta<typeof Icon> = {
  title: "Data Display/Icon",
  component: Icon,
};

export default meta;

type Story = StoryObj<typeof Icon>;

const { iconSizes, ...data } = icons;
const entries = Object.entries(data);

// @acme/icons의 아이콘 전체(24 기준).
export const Gallery: Story = {
  render: () => ({
    components: { Icon },
    setup: () => ({ entries }),
    template: `
      <ul class="grid w-87.5 grid-cols-4 gap-4">
        <li v-for="[name, icon] in entries" :key="name" class="flex flex-col items-center gap-2">
          <Icon class="text-icon-gray" :icon="icon" :size="24" />
          <span class="text-body-xsmall text-text-subtle">{{ name }}</span>
        </li>
      </ul>
    `,
  }),
};

// Figma 디자인 스타일의 7단계. 그 크기로 따로 그린 원본이 있으면 그것(chevronDown 20/18/16), 없으면 24를 줄여 쓴다.
export const Sizes: Story = {
  render: () => ({
    components: { Icon },
    setup: () => ({ shapes: [icons.close, icons.chevronDown], iconSizes }),
    template: `
      <div class="flex flex-col gap-4">
        <div v-for="(icon, index) in shapes" :key="index" class="flex items-end gap-4">
          <div v-for="size in iconSizes" :key="size" class="flex flex-col items-center gap-1">
            <Icon class="text-icon-gray" :icon="icon" :size="size" />
            <span class="text-body-xsmall text-text-subtle">{{ size }}</span>
          </div>
        </div>
      </div>
    `,
  }),
};

// 색은 currentColor라 글자색 토큰으로 바꾼다. label을 주면 의미 있는 아이콘(role="img")이 된다.
export const ColorAndLabel: Story = {
  render: () => ({
    components: { Icon },
    setup: () => ({ close: icons.close, arrowRight: icons.arrowRight }),
    template: `
      <div class="flex items-center gap-4">
        <Icon class="text-icon-gray" :icon="close" :size="24" />
        <Icon class="text-icon-primary" :icon="close" :size="24" />
        <Icon class="text-icon-danger" :icon="close" :size="24" />
        <Icon class="text-icon-gray" :icon="arrowRight" label="다음" :size="24" />
      </div>
    `,
  }),
};
