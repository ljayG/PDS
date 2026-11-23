import type { Meta, StoryObj } from "@storybook/vue3-vite";
import { ref } from "vue";
import { Button } from "./button";
import { ProgressBar, ProgressCircle } from "./progress-bar";

// React 스토리(packages/ui/src/progress-bar.stories.tsx)와 같은 구성이다.
const meta: Meta<typeof ProgressBar> = {
  title: "Feedback/ProgressBar",
  component: ProgressBar,
  args: { value: 62.5, type: "large", ariaLabel: "진행률" },
  argTypes: {
    type: { control: { type: "radio" }, options: ["large", "fill"] },
    value: { control: { type: "range", min: 0, max: 100, step: 1 } },
  },
  decorators: [() => ({ template: '<div class="w-87.5"><story /></div>' })],
};

export default meta;

type Story = StoryObj<typeof ProgressBar>;

export const Default: Story = {};

export const Fill: Story = { args: { type: "fill" } };

// Figma 원형(circular-determinate) 6단계.
export const Circle: Story = {
  render: () => ({
    components: { ProgressCircle },
    setup: () => ({ values: [0, 10, 30, 50, 80, 100] }),
    template: `
      <div class="flex flex-wrap items-center gap-6">
        <ProgressCircle v-for="value in values" :key="value" :aria-label="'진행률 ' + value + '%'" :value="value" />
      </div>
    `,
  }),
};

// 값을 바꾸면 채움이 0.3초 동안 부드럽게 바뀐다.
export const Animated: Story = {
  render: () => ({
    components: { Button, ProgressBar, ProgressCircle },
    setup: () => {
      const value = ref(30);
      const down = (): void => {
        value.value = Math.max(0, value.value - 20);
      };
      const up = (): void => {
        value.value = Math.min(100, value.value + 20);
      };
      return { value, down, up };
    },
    template: `
      <div class="flex flex-col gap-6">
        <ProgressBar aria-label="진행률" :value="value" />
        <ProgressBar aria-label="진행률" type="fill" :value="value" />
        <ProgressCircle aria-label="진행률" :value="value" />
        <div class="flex items-center gap-2">
          <Button size="small" variant="secondary" @click="down">-20</Button>
          <Button size="small" variant="secondary" @click="up">+20</Button>
          <span class="text-body-small text-text-subtle">{{ value }}%</span>
        </div>
      </div>
    `,
  }),
};

// Figma 샘플 "페이지 안에서 로딩": 안내 글자 아래 폭 240 막대(Figma 안쪽 여백 좌우 24를 class로), 간격 16.
export const InPage: Story = {
  render: () => ({
    components: { ProgressBar },
    template: `
      <div class="flex flex-col items-center gap-4">
        <p id="update-label" class="text-body-small text-text-basic">앱 업데이트 중입니다.</p>
        <div class="w-60 px-6 py-1">
          <ProgressBar aria-labelledby="update-label" :value="62.5" />
        </div>
      </div>
    `,
  }),
};

// Figma 샘플 "상단에서 로딩": 화면 위 전체 폭의 fill 막대(Figma 위아래 여백 4를 class로).
export const TopOfScreen: Story = {
  render: () => ({
    components: { ProgressBar },
    template: `
      <div class="w-97.5 border border-border-neutral-light">
        <ProgressBar aria-label="자산 연결 진행률" class="my-1" type="fill" :value="20" />
        <p class="px-5 py-4 text-body-small text-text-basic">자산을 연결하고 있어요</p>
      </div>
    `,
  }),
  decorators: [() => ({ template: "<story />" })],
};
