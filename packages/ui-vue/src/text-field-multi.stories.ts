import type { Meta, StoryObj } from "@storybook/vue3-vite";
import { reactive, ref, watchEffect } from "vue";
import { TextFieldMulti } from "./text-field-multi";
import type { TextFieldMultiSize } from "./text-field-multi";

// React 스토리(packages/ui/src/text-field-multi.stories.tsx)와 같은 구성이다.
// React의 defaultValue는 스토리 안의 값과 v-model로 만든다(value arg가 처음 값).
const sizes: TextFieldMultiSize[] = ["large", "medium", "small"];
const card = [4, 4, 4, 4];
const filled = ["1234", "5678", "9012", "3456"];

interface Args {
  value?: string[];
  label?: string;
  segments: number[];
  separator?: string;
  maskedSegments?: number[];
  placeholder?: string[];
  hint?: string;
  error?: string;
  success?: string;
  size?: TextFieldMultiSize;
  disabled?: boolean;
  readonly?: boolean;
}

const meta: Meta<Args> = {
  title: "Inputs/TextFieldMulti",
  component: TextFieldMulti,
  args: {
    label: "레이블",
    segments: card,
    hint: "입력시 필요한 정보를 입력해 주세요",
    size: "large",
  },
  argTypes: {
    size: { control: { type: "radio" }, options: sizes },
    disabled: { control: { type: "boolean" } },
    readonly: { control: { type: "boolean" } },
  },
  decorators: [() => ({ template: '<div class="w-87.5"><story /></div>' })],
  render: (args) => ({
    components: { TextFieldMulti },
    setup: () => {
      const value = ref<string[]>([]);
      watchEffect(() => {
        value.value = args.value ? [...args.value] : [];
      });
      const props = (): Omit<Args, "value"> => {
        const { value: _value, ...rest } = args;
        return rest;
      };
      return { value, props };
    },
    template: '<TextFieldMulti v-model="value" v-bind="props()" />',
  }),
};

export default meta;

type Story = StoryObj<Args>;

// 칸이 차면 다음 칸으로 넘어간다. 16자리를 붙여넣으면 네 칸에 나뉘어 들어간다.
export const Default: Story = {};

export const WithValue: Story = { args: { value: filled } };

// 3, 4번째 칸을 가린다.
export const Masked: Story = { args: { value: filled, maskedSegments: [2, 3], hint: undefined } };

// 유효기간: 두 칸, 구분자 "/".
export const Expiry: Story = {
  args: { label: "카드 유효기간", segments: [2, 2], separator: "/", placeholder: ["MM", "YY"], hint: undefined },
};

export const Error: Story = {
  args: { value: ["1234", "3456", "5678", "9012"], error: "오류가 있는 경우 입력해주세요" },
};

export const Disabled: Story = { args: { disabled: true, hint: undefined } };

export const ReadOnly: Story = { args: { readonly: true, value: filled, hint: undefined } };

export const Controlled: Story = {
  render: () => ({
    components: { TextFieldMulti },
    setup: () => ({ card, value: ref(["", "", "", ""]) }),
    template: `
      <div class="flex flex-col gap-4">
        <TextFieldMulti v-model="value" label="카드번호" :segments="card" />
        <p class="text-body-small text-text-subtle">값: {{ value.join("") || "없음" }}</p>
      </div>
    `,
  }),
};

// Figma의 Size x State 매트릭스(Text_field__multi)와 비교하기 위한 전체 보기.
export const Matrix: Story = {
  decorators: [],
  render: () => ({
    components: { TextFieldMulti },
    setup: () => {
      const values = reactive<Record<string, string[]>>({});
      for (const size of sizes) {
        values[`${size}-hint`] = [];
        values[`${size}-error`] = [...filled];
        values[`${size}-success`] = [...filled];
        values[`${size}-disabled`] = [];
        values[`${size}-readonly`] = [...filled];
      }
      return { sizes, card, values };
    },
    template: `
      <div class="flex flex-col gap-8">
        <div v-for="size in sizes" :key="size" class="grid grid-cols-[repeat(5,22.5rem)] gap-6">
          <TextFieldMulti v-model="values[size + '-hint']" hint="입력시 필요한 정보를 입력해 주세요" label="레이블" :segments="card" :size="size" />
          <TextFieldMulti v-model="values[size + '-error']" error="오류가 있는 경우 입력해주세요" label="레이블" :segments="card" :size="size" />
          <TextFieldMulti v-model="values[size + '-success']" label="레이블" :segments="card" :size="size" success="메시지를 입력해 주세요" />
          <TextFieldMulti v-model="values[size + '-disabled']" disabled label="레이블" :segments="card" :size="size" />
          <TextFieldMulti v-model="values[size + '-readonly']" label="레이블" readonly :segments="card" :size="size" />
        </div>
      </div>
    `,
  }),
};
