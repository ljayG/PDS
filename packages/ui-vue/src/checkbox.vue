<script setup lang="ts">
import { computed, ref, watchEffect } from "vue";
import type { CheckboxSize, CheckboxVariant } from "./checkbox";
import { inputAttrs } from "./input-attrs";

// @acme/ui의 Checkbox(checkbox.tsx)를 옮겼다. 선택 여부는 v-model(boolean)이다.
// - 라벨은 기본 slot이다. 라벨 없이 단독으로 쓰면 스크린리더가 읽을 이름으로 aria-label이나 aria-labelledby를 꼭 준다.
//   단독이면 위아래 여백이 없어 Figma checkbox__item과 같은 크기(large 24px, medium 20px)가 된다.
// - class와 style은 바깥 label에, 나머지 속성(name, value, required, aria-*, 리스너)은 input에 붙는다(input-attrs.ts).
// 값은 Figma PDS_v2 Checkbox 기준 (large 24px, medium 20px, 박스 radius 6px, 라벨과 gap 8px).
// 입력 요소 자체를 스타일링(appearance-none)해서 브라우저 기본 포커스 링을 그대로 쓴다.
// 입력, 표시(svg), 라벨 텍스트는 같은 그리드의 형제라서 peer-*로 상태를 전달할 수 있다.
defineOptions({ inheritAttrs: false });

const checked = defineModel<boolean>({ default: false });

const {
  variant = "box",
  size = "large",
  indeterminate = false,
} = defineProps<{
  variant?: CheckboxVariant;
  size?: CheckboxSize;
  /** 일부만 선택된 상태(가로선). box에서만 표시되며(Figma에 check 형태의 정의가 없다), DOM의 indeterminate 속성으로도 반영된다. */
  indeterminate?: boolean;
}>();

defineSlots<{ default?: () => unknown }>();

const isBox = computed(() => variant === "box");

// indeterminate는 HTML 속성이 없어 DOM 속성으로 넣는다.
const inputRef = ref<HTMLInputElement>();
watchEffect(() => {
  if (inputRef.value) inputRef.value.indeterminate = isBox.value && indeterminate;
});

// 포커스는 focus()로만 연다. input 요소는 내보내지 않는다(DOM을 직접 바꾸면 v-model 값과 어긋난다). CLAUDE.md Vue 규칙 참고.
defineExpose({ focus: (options?: FocusOptions) => inputRef.value?.focus(options) });

const boxInput =
  "peer col-start-1 row-start-1 cursor-pointer appearance-none rounded-xsmall border " +
  "transition-colors duration-200 " +
  "border-border-neutral bg-element-white " +
  "enabled:checked:border-transparent enabled:checked:bg-element-primary " +
  "enabled:indeterminate:border-transparent enabled:indeterminate:bg-element-primary " +
  "disabled:cursor-not-allowed disabled:border-border-disabled disabled:bg-element-disabled";

// check 형태는 박스를 그리지 않고 입력 영역(포커스 링 용도)만 남긴다.
const checkInput =
  "peer col-start-1 row-start-1 cursor-pointer appearance-none rounded-min disabled:cursor-not-allowed";

// 라벨이 있을 때만 위아래 여백을 둔다(box 3px, check 2px). 단독이면 입력 크기 그대로다.
const verticalMargin: Record<CheckboxVariant, string> = {
  box: "my-0.75",
  check: "my-0.5",
};

// 표시(체크, 가로선)는 입력 위에 겹쳐 그리고, 클릭은 입력이 받는다.
const markBase = "pointer-events-none col-start-1 row-start-1 place-self-center stroke-current";
const boxMark = `${markBase} text-element-white peer-disabled:text-text-disabled`;
// 선택 안 됨은 연한 회색, 선택됨은 보라색 체크. 둘은 선 굵기와 경로가 달라 svg를 따로 둔다.
// Figma에 disabled 정의가 없어 비활성은 연한 회색으로 둔다(추정).
const checkMarkOff = `${markBase} text-input-border transition-opacity duration-200 peer-checked:opacity-0 peer-disabled:text-element-disabled`;
const checkMarkOn = `${markBase} text-element-primary opacity-0 transition-opacity duration-200 peer-checked:opacity-100 peer-disabled:text-element-disabled`;

interface Stroke {
  d: string;
  width: number;
}

const sizes: Record<
  CheckboxSize,
  {
    input: string;
    box: { check: string; dash: string };
    check: { svg: string; viewBox: string; off: Stroke; on: Stroke };
    label: string;
  }
> = {
  large: {
    input: "size-6",
    box: { check: "size-4", dash: "h-0.5 w-3.5" },
    check: {
      svg: "size-6",
      viewBox: "0 0 24 24",
      off: { d: "M19.48 6L10.84 18L4.6 12.72", width: 2.2 },
      on: { d: "M19.48 6L10.84 18L4.6 12.72", width: 2.6 },
    },
    label: "text-label-large",
  },
  medium: {
    input: "size-5",
    box: { check: "size-3", dash: "h-0.5 w-3" },
    check: {
      svg: "size-4",
      viewBox: "0 0 16 16",
      off: { d: "M14.4 2.8L7.2 12.8L2 8.4", width: 2 },
      on: { d: "M14 3.2L6.8 13.2L1.6 8.8", width: 2.4 },
    },
    label: "text-label-medium",
  },
};
</script>

<template>
  <label
    :class="[
      'inline-grid grid-flow-col items-center justify-start gap-x-2 has-disabled:cursor-not-allowed',
      $attrs.class,
    ]"
    :style="$attrs.style"
  >
    <!-- type은 v-bind 뒤에 둬 쓰는 쪽 속성이 덮지 못하게 한다. -->
    <input
      ref="inputRef"
      v-model="checked"
      v-bind="inputAttrs($attrs)"
      type="checkbox"
      :class="[isBox ? boxInput : checkInput, $slots.default ? verticalMargin[variant] : '', sizes[size].input]"
    />
    <svg
      v-if="isBox && indeterminate"
      aria-hidden="true"
      :class="[boxMark, sizes[size].box.dash]"
      fill="none"
      stroke-linecap="round"
      :stroke-width="size === 'large' ? 2 : 1.6"
      :viewBox="size === 'large' ? '0 0 14 2' : '0 0 12 2'"
    >
      <path :d="size === 'large' ? 'M1 1H13' : 'M1 1H11'" />
    </svg>
    <svg
      v-if="isBox && !indeterminate"
      aria-hidden="true"
      :class="[boxMark, 'opacity-0 transition-opacity duration-200 peer-checked:opacity-100', sizes[size].box.check]"
      fill="none"
      stroke-linecap="round"
      stroke-linejoin="round"
      :stroke-width="size === 'large' ? 1.8 : 1.6"
      :viewBox="size === 'large' ? '0 0 16 16' : '0 0 12 12'"
    >
      <path :d="size === 'large' ? 'M14.4 2.8L7.2 12.8L2 8.4' : 'M10.8 2.1L5.4 9.6L1.5 6.3'" />
    </svg>
    <template v-if="!isBox">
      <svg
        aria-hidden="true"
        :class="[checkMarkOff, sizes[size].check.svg]"
        fill="none"
        stroke-linecap="round"
        stroke-linejoin="round"
        :stroke-width="sizes[size].check.off.width"
        :viewBox="sizes[size].check.viewBox"
      >
        <path :d="sizes[size].check.off.d" />
      </svg>
      <svg
        aria-hidden="true"
        :class="[checkMarkOn, sizes[size].check.svg]"
        fill="none"
        stroke-linecap="round"
        stroke-linejoin="round"
        :stroke-width="sizes[size].check.on.width"
        :viewBox="sizes[size].check.viewBox"
      >
        <path :d="sizes[size].check.on.d" />
      </svg>
    </template>
    <span
      v-if="$slots.default"
      :class="['col-start-2 row-start-1 text-text-bolder peer-disabled:text-text-disabled', sizes[size].label]"
    >
      <slot />
    </span>
  </label>
</template>
