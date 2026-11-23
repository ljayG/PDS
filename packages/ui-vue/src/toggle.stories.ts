import type { Meta, StoryObj } from "@storybook/vue3-vite";
import { reactive, ref, watchEffect } from "vue";
import { Toggle } from "./toggle";
import type { ToggleSize } from "./toggle";

// React 스토리(packages/ui/src/toggle.stories.tsx)와 같은 구성이다.
// React의 defaultChecked는 스토리 안의 값과 v-model로 만든다.
const sizes: ToggleSize[] = ["large", "medium", "small"];

interface Args {
  size?: ToggleSize;
  icon?: boolean;
  checked?: boolean;
  disabled?: boolean;
}

const meta: Meta<Args> = {
  title: "Selection/Toggle",
  component: Toggle,
  args: { size: "large" },
  argTypes: {
    size: { control: { type: "radio" }, options: sizes },
    checked: { control: { type: "boolean" } },
    disabled: { control: { type: "boolean" } },
  },
  render: (args) => ({
    components: { Toggle },
    setup: () => {
      const checked = ref(false);
      watchEffect(() => {
        checked.value = args.checked ?? false;
      });
      return { args, checked };
    },
    template: '<Toggle v-model="checked" :disabled="args.disabled" :icon="args.icon" :size="args.size">스위치</Toggle>',
  }),
};

export default meta;

type Story = StoryObj<Args>;

export const Default: Story = {};

export const Checked: Story = { args: { checked: true } };

export const Disabled: Story = { args: { disabled: true } };

// 켜졌을 때 체크 아이콘을 표시한다 (medium, small만)
export const WithIcon: Story = { args: { icon: true, size: "medium", checked: true } };

// 라벨 없이 단독으로 쓰는 형태. 접근 가능한 이름(aria-label)이 필수다.
export const Standalone: Story = {
  render: (args) => ({
    components: { Toggle },
    setup: () => ({ args }),
    template: '<Toggle aria-label="알림 받기" :size="args.size" />',
  }),
};

// Figma Toggle의 Select x Type x Size x State 매트릭스와 비교하기 위한 전체 보기
export const Matrix: Story = {
  render: () => ({
    components: { Toggle },
    setup: () => {
      // 키 끝이 -true면 처음에 켠다.
      const state = reactive<Record<string, boolean>>({});
      const keys = [...sizes.map((size) => `plain-${size}`), "icon-medium", "icon-small"];
      for (const key of keys) {
        for (const checked of [false, true]) {
          state[`${key}-${checked}-a`] = checked;
          state[`${key}-${checked}-b`] = checked;
        }
      }
      return { sizes, state, iconSizes: ["medium", "small"] };
    },
    template: `
      <div class="flex flex-col gap-6">
        <div v-for="size in sizes" :key="size" class="flex flex-col gap-4">
          <div v-for="checked in [false, true]" :key="String(checked)" class="flex items-center gap-8">
            <Toggle v-model="state['plain-' + size + '-' + checked + '-a']" :size="size">스위치</Toggle>
            <Toggle v-model="state['plain-' + size + '-' + checked + '-b']" disabled :size="size">스위치</Toggle>
          </div>
        </div>
        <div v-for="size in iconSizes" :key="'icon-' + size" class="flex flex-col gap-4">
          <div v-for="checked in [false, true]" :key="String(checked)" class="flex items-center gap-8">
            <Toggle v-model="state['icon-' + size + '-' + checked + '-a']" icon :size="size">스위치</Toggle>
            <Toggle v-model="state['icon-' + size + '-' + checked + '-b']" disabled icon :size="size">스위치</Toggle>
          </div>
        </div>
      </div>
    `,
  }),
};
