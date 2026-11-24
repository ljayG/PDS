import type { Meta, StoryObj } from "@storybook/vue3-vite";
import { reactive, ref, watchEffect } from "vue";
import { Button } from "./button";
import { TextField } from "./text-field";
import type { TextFieldAlign, TextFieldAppearance, TextFieldLayout, TextFieldSize } from "./text-field";

// React 스토리(packages/ui/src/text-field.stories.tsx)와 같은 구성이다.
// React의 defaultValue는 스토리 안의 값과 v-model로 만든다(value arg가 처음 값).
// TextFieldSelect 스토리(WithSelectStart, WithSelectEnd, WithSelectControlled, WithSelectMatrix)는
// TextFieldSelect를 옮기는 4단계에서 추가한다.
const sizes: TextFieldSize[] = ["large", "medium", "small"];
const aligns: TextFieldAlign[] = ["left", "right"];

interface Args {
  value?: string;
  label?: string;
  placeholder?: string;
  hint?: string;
  error?: string;
  success?: string;
  size?: TextFieldSize;
  align?: TextFieldAlign;
  layout?: TextFieldLayout;
  appearance?: TextFieldAppearance;
  unit?: string;
  secureIcon?: boolean;
  emailDomains?: boolean;
  type?: string;
  disabled?: boolean;
  readonly?: boolean;
  /** full 레이아웃 오른쪽 끝 버튼(action slot). */
  withButton?: boolean;
}

const meta: Meta<Args> = {
  title: "Inputs/TextField",
  component: TextField,
  args: {
    label: "레이블",
    placeholder: "내용을 입력하세요",
    hint: "입력시 필요한 정보를 입력해 주세요",
    size: "large",
    align: "left",
  },
  argTypes: {
    size: { control: { type: "radio" }, options: sizes },
    align: { control: { type: "radio" }, options: aligns },
    disabled: { control: { type: "boolean" } },
    readonly: { control: { type: "boolean" } },
  },
  decorators: [() => ({ template: '<div class="w-87.5"><story /></div>' })],
  render: (args) => ({
    components: { Button, TextField },
    setup: () => {
      const value = ref("");
      watchEffect(() => {
        value.value = args.value ?? "";
      });
      const props = (): Omit<Args, "value" | "withButton"> => {
        const { value: _value, withButton: _withButton, ...rest } = args;
        return rest;
      };
      return { args, value, props };
    },
    template: `
      <TextField v-model="value" v-bind="props()">
        <template v-if="args.withButton" #action>
          <Button size="small" variant="secondary">버튼</Button>
        </template>
      </TextField>
    `,
  }),
};

export default meta;

type Story = StoryObj<Args>;

export const Default: Story = {};

// 입력하면 포커스 상태(보라색 테두리)와 지우기 버튼을 볼 수 있다.
export const WithValue: Story = { args: { value: "입력 값" } };

export const Error: Story = {
  args: { value: "입력 값", error: "오류가 있는 경우 입력해주세요" },
};

export const Success: Story = {
  args: { value: "입력 값", success: "메시지를 입력해 주세요" },
};

export const Disabled: Story = { args: { disabled: true } };

export const ReadOnly: Story = {
  args: { readonly: true, value: "입력 값", hint: undefined },
};

// 오른쪽 정렬과 단위 (Figma Align=right)
export const RightWithUnit: Story = { args: { align: "right", unit: "원" } };

// 제어 컴포넌트에서도 지우기 버튼이 값을 비워야 한다.
export const Controlled: Story = {
  render: (args) => ({
    components: { TextField },
    setup: () => ({ args, value: ref("입력 값") }),
    template: '<TextField v-model="value" v-bind="args" />',
  }),
};

// 라벨 없이 쓰는 형태. 접근 가능한 이름(aria-label)이 필수다.
export const WithoutLabel: Story = {
  render: (args) => ({
    components: { TextField },
    setup: () => ({ args }),
    template:
      '<TextField :align="args.align" aria-label="검색어" placeholder="검색어를 입력하세요" :size="args.size" />',
  }),
};

// 매트릭스 한 줄(5개 상태)의 처음 값. 키별로 v-model에 연결한다.
const matrixValues = (keys: string[]): Record<string, string> =>
  reactive(Object.fromEntries(keys.map((key) => [key, key.endsWith("-empty") ? "" : "입력 값"])));

const stateKeys = (prefix: string): string[] => [
  `${prefix}-hint-empty`,
  `${prefix}-error`,
  `${prefix}-success`,
  `${prefix}-disabled-empty`,
  `${prefix}-readonly`,
];

// Figma의 Size x Align x State 매트릭스(text_field)와 비교하기 위한 전체 보기.
// focused는 입력창을 직접 클릭해서 확인한다.
export const Matrix: Story = {
  decorators: [],
  render: () => ({
    components: { TextField },
    setup: () => ({
      aligns,
      sizes,
      values: matrixValues(aligns.flatMap((align) => sizes.flatMap((size) => stateKeys(`${align}-${size}`)))),
    }),
    template: `
      <div class="flex flex-col gap-8">
        <template v-for="align in aligns" :key="align">
          <div v-for="size in sizes" :key="align + size" class="grid grid-cols-[repeat(5,22.5rem)] gap-6">
            <TextField v-model="values[align + '-' + size + '-hint-empty']" :align="align" hint="입력시 필요한 정보를 입력해 주세요" label="레이블" placeholder="내용을 입력하세요" :size="size" :unit="align === 'right' ? '원' : undefined" />
            <TextField v-model="values[align + '-' + size + '-error']" :align="align" error="오류가 있는 경우 입력해주세요" label="레이블" :size="size" :unit="align === 'right' ? '원' : undefined" />
            <TextField v-model="values[align + '-' + size + '-success']" :align="align" label="레이블" :size="size" success="메시지를 입력해 주세요" :unit="align === 'right' ? '원' : undefined" />
            <TextField v-model="values[align + '-' + size + '-disabled-empty']" :align="align" disabled label="레이블" placeholder="내용을 입력하세요" :size="size" :unit="align === 'right' ? '원' : undefined" />
            <TextField v-model="values[align + '-' + size + '-readonly']" :align="align" label="레이블" readonly :size="size" :unit="align === 'right' ? '원' : undefined" />
          </div>
        </template>
      </div>
    `,
  }),
};

// ---- 라벨이 박스 안 왼쪽 (layout="row", Figma Text_field__row) ----
// 자물쇠(secureIcon)는 보안 정보임을 보여주는 장식이다.

export const Row: Story = { args: { layout: "row", secureIcon: true } };

export const RowRightWithUnit: Story = {
  args: { layout: "row", align: "right", unit: "원", secureIcon: true, placeholder: "금액 입력" },
};

// Figma의 Align x Size x State 매트릭스(Text_field__row)와 비교하기 위한 전체 보기.
export const RowMatrix: Story = {
  decorators: [],
  render: () => ({
    components: { TextField },
    setup: () => ({
      aligns,
      sizes,
      values: matrixValues(aligns.flatMap((align) => sizes.flatMap((size) => stateKeys(`${align}-${size}`)))),
    }),
    template: `
      <div class="flex flex-col gap-8">
        <template v-for="align in aligns" :key="align">
          <div v-for="size in sizes" :key="align + size" class="grid grid-cols-[repeat(5,22.5rem)] gap-6">
            <TextField v-model="values[align + '-' + size + '-hint-empty']" :align="align" hint="입력시 필요한 정보를 입력해 주세요" label="레이블" layout="row" placeholder="내용을 입력하세요" secure-icon :size="size" :unit="align === 'right' ? '원' : undefined" />
            <TextField v-model="values[align + '-' + size + '-error']" :align="align" error="오류가 있는 경우 입력해주세요" label="레이블" layout="row" secure-icon :size="size" :unit="align === 'right' ? '원' : undefined" />
            <TextField v-model="values[align + '-' + size + '-success']" :align="align" label="레이블" layout="row" secure-icon :size="size" success="메시지를 입력해 주세요" :unit="align === 'right' ? '원' : undefined" />
            <TextField v-model="values[align + '-' + size + '-disabled-empty']" :align="align" disabled label="레이블" layout="row" placeholder="내용을 입력하세요" secure-icon :size="size" :unit="align === 'right' ? '원' : undefined" />
            <TextField v-model="values[align + '-' + size + '-readonly']" :align="align" label="레이블" layout="row" readonly secure-icon :size="size" :unit="align === 'right' ? '원' : undefined" />
          </div>
        </template>
      </div>
    `,
  }),
};

// ---- 라벨이 박스 안 값 위 (layout="full", Figma Text_field__full) ----
// appearance="fill"은 평소 회색 배경, 포커스·오류일 때는 line과 같다. 크기는 하나(높이 80)다.

export const Full: Story = { args: { layout: "full", hint: undefined } };

export const FullFill: Story = { args: { layout: "full", appearance: "fill", hint: undefined } };

export const FullWithButton: Story = { args: { layout: "full", hint: undefined, withButton: true } };

// Figma의 Type x Additional Elements x State 매트릭스와 비교하기 위한 전체 보기.
export const FullMatrix: Story = {
  decorators: [],
  render: () => ({
    components: { Button, TextField },
    setup: () => {
      const rows = (["line", "fill"] as const).flatMap((appearance) =>
        [false, true].map((withButton) => ({ key: `${appearance}-${String(withButton)}`, appearance, withButton })),
      );
      return { rows, values: matrixValues(rows.flatMap((row) => stateKeys(row.key))) };
    },
    template: `
      <div class="flex flex-col gap-8">
        <div v-for="row in rows" :key="row.key" class="grid grid-cols-[repeat(5,22.5rem)] gap-6">
          <TextField v-model="values[row.key + '-hint-empty']" :appearance="row.appearance" label="레이블" layout="full" placeholder="내용을 입력하세요">
            <template v-if="row.withButton" #action><Button disabled size="small" variant="secondary">버튼</Button></template>
          </TextField>
          <TextField v-model="values[row.key + '-error']" :appearance="row.appearance" error="오류가 있는 경우 입력해주세요" label="레이블" layout="full">
            <template v-if="row.withButton" #action><Button size="small" variant="secondary">버튼</Button></template>
          </TextField>
          <TextField v-model="values[row.key + '-success']" :appearance="row.appearance" label="레이블" layout="full">
            <template v-if="row.withButton" #action><Button size="small" variant="secondary">버튼</Button></template>
          </TextField>
          <TextField v-model="values[row.key + '-disabled-empty']" :appearance="row.appearance" disabled label="레이블" layout="full" placeholder="내용을 입력하세요">
            <template v-if="row.withButton" #action><Button disabled size="small" variant="secondary">버튼</Button></template>
          </TextField>
          <TextField v-model="values[row.key + '-readonly']" :appearance="row.appearance" label="레이블" layout="full" readonly>
            <template v-if="row.withButton" #action><Button disabled size="small" variant="secondary">버튼</Button></template>
          </TextField>
        </div>
      </div>
    `,
  }),
};

// ---- 이메일 도메인 자동완성 (emailDomains) ----
// "@"를 입력하면 많이 쓰는 도메인 5개가 열리고, "@" 뒤 글자로 거른다. 목록에 없는 도메인은 그대로 입력한다.
export const EmailDomains: Story = {
  decorators: [() => ({ template: '<div class="h-96 w-87.5"><story /></div>' })],
  args: { emailDomains: true, label: "이메일", placeholder: "이메일을 입력하세요", type: "email", hint: undefined },
};
