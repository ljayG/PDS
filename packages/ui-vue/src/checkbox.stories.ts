import type { Meta, StoryObj } from "@storybook/vue3-vite";
import { reactive, ref, watchEffect } from "vue";
import { Checkbox } from "./checkbox";
import type { CheckboxSize, CheckboxVariant } from "./checkbox";

// React 스토리(packages/ui/src/checkbox.stories.tsx)와 같은 구성이다.
// React의 defaultChecked(처음 값만 주고 이후는 스스로 바뀜)는 스토리 안의 ref/reactive 값과 v-model로 만든다.
const sizes: CheckboxSize[] = ["large", "medium"];
const variants: CheckboxVariant[] = ["box", "check"];

interface Args {
  variant?: CheckboxVariant;
  size?: CheckboxSize;
  checked?: boolean;
  indeterminate?: boolean;
  disabled?: boolean;
}

const meta: Meta<Args> = {
  title: "Selection/Checkbox",
  component: Checkbox,
  args: {
    variant: "box",
    size: "large",
  },
  argTypes: {
    variant: { control: { type: "radio" }, options: variants },
    size: { control: { type: "radio" }, options: sizes },
    checked: { control: { type: "boolean" } },
    indeterminate: { control: { type: "boolean" } },
    disabled: { control: { type: "boolean" } },
  },
  render: (args) => ({
    components: { Checkbox },
    setup: () => {
      const checked = ref(false);
      watchEffect(() => {
        checked.value = args.checked ?? false;
      });
      return { args, checked };
    },
    template: `
      <Checkbox
        v-model="checked"
        :disabled="args.disabled"
        :indeterminate="args.indeterminate"
        :size="args.size"
        :variant="args.variant"
      >체크박스</Checkbox>
    `,
  }),
};

export default meta;

type Story = StoryObj<Args>;

export const Default: Story = {};

export const Checked: Story = { args: { checked: true } };

export const Indeterminate: Story = { args: { indeterminate: true } };

export const Disabled: Story = { args: { disabled: true } };

// 박스 없이 체크 표시만 있는 형태 (Figma check__item)
export const Check: Story = { args: { variant: "check" } };

export const CheckChecked: Story = { args: { variant: "check", checked: true } };

const rows = [
  { key: "off", checked: false, indeterminate: false },
  { key: "on", checked: true, indeterminate: false },
  { key: "indeterminate", checked: false, indeterminate: true },
];

// 처음 값을 정해 둔 체크 상태 묶음. [키, 처음 값] 쌍을 받아 키별로 v-model에 연결한다.
const initialState = (entries: [string, boolean][]): Record<string, boolean> => reactive(Object.fromEntries(entries));

// 행마다 켬/끔 두 개(a: 보통, b: disabled)의 [키, 처음 값].
const rowEntries = (size: CheckboxSize): [string, boolean][] =>
  rows.flatMap((row) => [
    [`${size}-${row.key}-a`, row.checked],
    [`${size}-${row.key}-b`, row.checked],
  ]);

// Figma의 Size x Check x State 매트릭스(checkbox__label)와 비교하기 위한 전체 보기
export const Matrix: Story = {
  render: () => ({
    components: { Checkbox },
    setup: () => ({
      sizes,
      rows,
      state: initialState(sizes.flatMap(rowEntries)),
    }),
    template: `
      <div class="flex flex-col gap-6">
        <div v-for="size in sizes" :key="size" class="flex flex-col gap-4">
          <div v-for="row in rows" :key="row.key" class="flex items-center gap-8">
            <Checkbox v-model="state[size + '-' + row.key + '-a']" :indeterminate="row.indeterminate" :size="size">체크박스</Checkbox>
            <Checkbox v-model="state[size + '-' + row.key + '-b']" disabled :indeterminate="row.indeterminate" :size="size">체크박스</Checkbox>
          </div>
        </div>
      </div>
    `,
  }),
};

// 세로로 쌓아 라벨이 컨테이너 폭만큼 늘어나도 표시가 박스 위에 그려져야 한다 (회귀 방지)
export const Stacked: Story = {
  render: () => ({
    components: { Checkbox },
    setup: () => ({ state: reactive({ a: true, b: false, c: true }) }),
    template: `
      <div class="flex w-80 flex-col gap-4">
        <Checkbox v-model="state.a">체크박스</Checkbox>
        <Checkbox v-model="state.b" indeterminate>체크박스</Checkbox>
        <Checkbox v-model="state.c" variant="check">체크박스</Checkbox>
      </div>
    `,
  }),
};

// 박스 없는 형태: 선택 안 됨(연한 회색)과 선택됨(보라색). indeterminate는 정의가 없다.
export const CheckMatrix: Story = {
  render: () => ({
    components: { Checkbox },
    setup: () => ({
      sizes,
      state: initialState(
        sizes.flatMap((size): [string, boolean][] => [
          [`${size}-off`, false],
          [`${size}-on`, true],
          [`${size}-disabled`, false],
        ]),
      ),
    }),
    template: `
      <div class="flex flex-col gap-6">
        <div v-for="size in sizes" :key="size" class="flex items-center gap-8">
          <Checkbox v-model="state[size + '-off']" :size="size" variant="check">체크박스</Checkbox>
          <Checkbox v-model="state[size + '-on']" :size="size" variant="check">체크박스</Checkbox>
          <Checkbox v-model="state[size + '-disabled']" disabled :size="size" variant="check">체크박스</Checkbox>
        </div>
      </div>
    `,
  }),
};

// 라벨 없이 단독으로 쓰는 형태 (Figma checkbox__item). 접근 가능한 이름(aria-label)이 필수다.
export const Standalone: Story = {
  render: (args) => ({
    components: { Checkbox },
    setup: () => ({ args }),
    template: '<Checkbox aria-label="약관 동의" :size="args.size" :variant="args.variant" />',
  }),
};

// Figma checkbox__item의 Size x Select x State 매트릭스(박스형)와 체크형을 단독으로 보여 준다.
// 단독이면 위아래 여백이 없어 large 24px, medium 20px 그대로다.
export const StandaloneMatrix: Story = {
  render: () => ({
    components: { Checkbox },
    setup: () => ({
      sizes,
      rows,
      state: initialState(
        sizes.flatMap((size): [string, boolean][] => [
          ...rowEntries(size),
          [`${size}-check-off`, false],
          [`${size}-check-on`, true],
        ]),
      ),
    }),
    template: `
      <div class="flex flex-col gap-6">
        <div v-for="size in sizes" :key="size" class="flex flex-col gap-4">
          <div v-for="row in rows" :key="row.key" class="flex items-center gap-8">
            <Checkbox v-model="state[size + '-' + row.key + '-a']" aria-label="체크박스" :indeterminate="row.indeterminate" :size="size" />
            <Checkbox v-model="state[size + '-' + row.key + '-b']" aria-label="체크박스" disabled :indeterminate="row.indeterminate" :size="size" />
          </div>
          <div class="flex items-center gap-8">
            <Checkbox v-model="state[size + '-check-off']" aria-label="체크박스" :size="size" variant="check" />
            <Checkbox v-model="state[size + '-check-on']" aria-label="체크박스" :size="size" variant="check" />
          </div>
        </div>
      </div>
    `,
  }),
};
