import type { Meta, StoryObj } from "@storybook/vue3-vite";
import { reactive, ref, watchEffect } from "vue";
import { Textarea } from "./textarea";

// React 스토리(packages/ui/src/textarea.stories.tsx)와 같은 구성이다.
// React의 defaultValue는 스토리 안의 값과 v-model로 만든다(value arg가 처음 값).
interface Args {
  value?: string;
  label?: string;
  placeholder?: string;
  hint?: string;
  error?: string;
  success?: string;
  maxLength?: number;
  disabled?: boolean;
  readonly?: boolean;
}

const meta: Meta<Args> = {
  title: "Inputs/Textarea",
  component: Textarea,
  args: {
    label: "레이블",
    placeholder: "내용을 입력하세요",
    hint: "입력시 필요한 정보를 입력해 주세요",
    maxLength: 100,
  },
  argTypes: {
    disabled: { control: { type: "boolean" } },
    readonly: { control: { type: "boolean" } },
  },
  decorators: [() => ({ template: '<div class="w-87.5"><story /></div>' })],
  render: (args) => ({
    components: { Textarea },
    setup: () => {
      const value = ref("");
      watchEffect(() => {
        value.value = args.value ?? "";
      });
      const props = (): Omit<Args, "value"> => {
        const { value: _value, ...rest } = args;
        return rest;
      };
      return { value, props };
    },
    template: '<Textarea v-model="value" v-bind="props()" />',
  }),
};

export default meta;

type Story = StoryObj<Args>;

export const Default: Story = {};

// 입력하면 포커스 상태(보라색 테두리)와 카운터 숫자 색을 볼 수 있다.
export const WithValue: Story = { args: { value: "입력 값" } };

// 최대 글자 수를 넘으면 입력은 되지만 카운터가 빨갛게 바뀐다. 오류 문구는 error로 넣는다.
export const OverLimit: Story = {
  args: { value: "가".repeat(120), error: "100자 이내로 입력해 주세요" },
};

export const Error: Story = {
  args: { value: "입력 값", error: "오류가 있는 경우 입력해주세요" },
};

export const Success: Story = {
  args: { value: "입력 값", success: "메시지를 입력해 주세요" },
};

export const Disabled: Story = { args: { disabled: true, value: "입력 값", hint: undefined } };

export const ReadOnly: Story = { args: { readonly: true, value: "입력 값", hint: undefined } };

// 카운터 없이 쓰는 형태.
export const WithoutCounter: Story = { args: { maxLength: undefined } };

export const Controlled: Story = {
  render: (args) => ({
    components: { Textarea },
    setup: () => ({ args, value: ref("입력 값") }),
    template: '<Textarea v-model="value" v-bind="args" />',
  }),
};

// 라벨 없이 쓰는 형태. 접근 가능한 이름(aria-label)이 필수다.
export const WithoutLabel: Story = {
  render: () => ({
    components: { Textarea },
    template: '<Textarea aria-label="문의 내용" :max-length="100" placeholder="문의 내용을 입력하세요" />',
  }),
};

// Figma의 State 매트릭스(text_area)와 비교하기 위한 전체 보기.
// focused는 입력창을 직접 클릭해서 확인한다.
export const Matrix: Story = {
  decorators: [],
  render: () => ({
    components: { Textarea },
    setup: () => ({
      values: reactive({
        hint: "",
        error: "가".repeat(120),
        success: "가".repeat(98),
        disabled: "가".repeat(98),
        readonly: "가".repeat(98),
      }),
    }),
    template: `
      <div class="grid grid-cols-[repeat(5,22.5rem)] gap-10">
        <Textarea v-model="values.hint" hint="입력시 필요한 정보를 입력해 주세요" label="레이블" :max-length="100" placeholder="내용을 입력하세요" />
        <Textarea v-model="values.error" error="오류가 있는 경우 입력해주세요" label="레이블" :max-length="100" />
        <Textarea v-model="values.success" label="레이블" :max-length="100" success="메시지를 입력해 주세요" />
        <Textarea v-model="values.disabled" disabled label="레이블" :max-length="100" />
        <Textarea v-model="values.readonly" label="레이블" :max-length="100" readonly />
      </div>
    `,
  }),
};
