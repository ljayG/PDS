import type { Meta, StoryObj } from "@storybook/vue3-vite";
import { reactive, ref, watchEffect } from "vue";
import { Radio } from "./radio";
import type { RadioSize } from "./radio";

// React 스토리(packages/ui/src/radio.stories.tsx)와 같은 구성이다.
// React의 defaultChecked는 스토리 안의 값과 v-model로 만든다. 선택은 v-model 값이 value(없으면 "on")와 같을 때다.
const sizes: RadioSize[] = ["large", "medium"];

interface Args {
  size?: RadioSize;
  checked?: boolean;
  disabled?: boolean;
}

const meta: Meta<Args> = {
  title: "Selection/Radio",
  component: Radio,
  args: { size: "large" },
  argTypes: {
    size: { control: { type: "radio" }, options: sizes },
    checked: { control: { type: "boolean" } },
    disabled: { control: { type: "boolean" } },
  },
  render: (args) => ({
    components: { Radio },
    setup: () => {
      const picked = ref<string>();
      watchEffect(() => {
        picked.value = args.checked ? "on" : undefined;
      });
      return { args, picked };
    },
    template: '<Radio v-model="picked" :disabled="args.disabled" :size="args.size">라디오버튼</Radio>',
  }),
};

export default meta;

type Story = StoryObj<Args>;

export const Default: Story = {};

export const Checked: Story = { args: { checked: true } };

export const Disabled: Story = { args: { disabled: true } };

// 같은 name의 라디오는 하나만 선택된다 (Tab으로 그룹에 들어가 방향키로 이동)
export const Group: Story = {
  render: (args) => ({
    components: { Radio },
    setup: () => ({ args, picked: ref("신용카드"), labels: ["신용카드", "간편결제", "계좌이체"] }),
    template: `
      <div class="flex flex-col gap-4" role="radiogroup">
        <Radio v-for="label in labels" :key="label" v-model="picked" name="payment" :size="args.size" :value="label">
          {{ label }}
        </Radio>
      </div>
    `,
  }),
};

// 처음 선택을 정해 둔 묶음. 키(name)마다 하나의 v-model 값이고, checked=true 행은 처음에 선택한다.
const initialPicks = (): Record<string, string | undefined> => {
  const picks = reactive<Record<string, string | undefined>>({});
  for (const size of sizes) {
    picks[`a-${size}-true`] = "on";
    picks[`b-${size}-true`] = "on";
  }
  return picks;
};

// Figma의 Size x Check x State 매트릭스(radio_button)와 비교하기 위한 전체 보기
export const Matrix: Story = {
  render: () => ({
    components: { Radio },
    setup: () => ({ sizes, picks: initialPicks() }),
    template: `
      <div class="flex flex-col gap-6">
        <div v-for="size in sizes" :key="size" class="flex flex-col gap-4">
          <div v-for="checked in [false, true]" :key="String(checked)" class="flex items-center gap-8">
            <Radio v-model="picks['a-' + size + '-' + checked]" :name="'a-' + size + '-' + checked" :size="size">라디오버튼</Radio>
            <Radio v-model="picks['b-' + size + '-' + checked]" disabled :name="'b-' + size + '-' + checked" :size="size">라디오버튼</Radio>
          </div>
        </div>
      </div>
    `,
  }),
};

// 라벨 없이 단독으로 쓰는 형태 (Figma radio_button__item). 접근 가능한 이름(aria-label)이 필수다.
export const Standalone: Story = {
  render: (args) => ({
    components: { Radio },
    setup: () => ({ args }),
    template: '<Radio aria-label="결제 수단" :size="args.size" />',
  }),
};

// Figma radio_button__item의 Size x Check x State 매트릭스를 단독으로 보여 준다.
// 단독이면 위아래 여백이 없어 large 24px, medium 20px 그대로다.
export const StandaloneMatrix: Story = {
  render: () => ({
    components: { Radio },
    setup: () => ({ sizes, picks: initialPicks() }),
    template: `
      <div class="flex flex-col gap-6">
        <div v-for="size in sizes" :key="size" class="flex flex-col gap-4">
          <div v-for="checked in [false, true]" :key="String(checked)" class="flex items-center gap-8">
            <Radio v-model="picks['a-' + size + '-' + checked]" aria-label="라디오버튼" :name="'a-' + size + '-' + checked" :size="size" />
            <Radio v-model="picks['b-' + size + '-' + checked]" aria-label="라디오버튼" disabled :name="'b-' + size + '-' + checked" :size="size" />
          </div>
        </div>
      </div>
    `,
  }),
};
