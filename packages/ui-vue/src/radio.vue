<script setup lang="ts">
import { computed, ref } from "vue";
import type { RadioSize } from "./radio";
import { inputAttrs } from "./input-attrs";

// @acme/ui의 Radio(radio.tsx)를 옮겼다. Vue 기본 radio처럼 같은 v-model과 각자의 value로 선택을 정한다(사용자 확인).
//   <Radio v-model="payment" name="payment" value="card">신용카드</Radio>
// - 방향키 이동과 Tab 한 번으로 묶음에 들어가는 것은 브라우저가 같은 name끼리 처리한다. 묶음에는 name도 함께 준다.
// - 라벨은 기본 slot이다. 라벨 없이 단독으로 쓰면 aria-label이나 aria-labelledby를 꼭 준다.
//   단독이면 위아래 여백이 없어 Figma radio_button__item과 같은 크기(large 24px, medium 20px)가 된다.
// - class와 style은 바깥 label에, 나머지 속성(name, required, aria-*, 리스너)은 input에 붙는다(input-attrs.ts).
// 값은 Figma PDS_v2 Radio button 기준 (large 24px, medium 20px, 라벨과 gap 8px).
// 선택 시 테두리 굵기(large 1.6px, medium 1.4px)는 Figma 값이며 대응하는 토큰이나 스케일이 없어 직접 적었다.
defineOptions({ inheritAttrs: false });

const model = defineModel<string | number>();

const { value, size = "large" } = defineProps<{
  /** 이 항목의 값. v-model 값과 같으면 선택된다. */
  value?: string | number;
  size?: RadioSize;
}>();

defineSlots<{ default?: () => unknown }>();

// Vue 기본 v-model(radio)은 value와 v-model이 둘 다 없으면 undefined끼리 같다고 보고 선택해 버린다.
// 그래서 브라우저처럼 value가 없으면 "on"으로 보고 직접 비교한다.
// 숫자 1과 문자열 "1"도 같다고 본다(Vue 기본 radio의 looseEqual과 같다).
const ownValue = computed(() => value ?? "on");
const checked = computed(() => model.value !== undefined && String(model.value) === String(ownValue.value));

function onChange(): void {
  model.value = ownValue.value;
}

const inputRef = ref<HTMLInputElement>();
// 포커스는 focus()로만 연다. input 요소는 내보내지 않는다(DOM을 직접 바꾸면 v-model 값과 어긋난다). CLAUDE.md Vue 규칙 참고.
defineExpose({ focus: (options?: FocusOptions) => inputRef.value?.focus(options) });

const input =
  "peer col-start-1 row-start-1 cursor-pointer appearance-none rounded-full border " +
  "border-element-neutral transition-colors duration-200 " +
  "enabled:checked:border-element-primary " +
  "disabled:cursor-not-allowed disabled:border-transparent disabled:bg-element-disabled";

// 안쪽 점은 입력 위에 겹쳐 그리고, 클릭은 입력이 받는다.
const dot =
  "pointer-events-none col-start-1 row-start-1 scale-0 place-self-center rounded-full opacity-0 " +
  "bg-element-primary transition duration-200 peer-checked:scale-100 peer-checked:opacity-100 " +
  "peer-disabled:bg-element-disabled-on";

const sizes: Record<RadioSize, { input: string; dot: string; label: string }> = {
  large: {
    input: "size-6 enabled:checked:border-[1.6px]",
    dot: "size-3",
    label: "text-label-large",
  },
  medium: {
    input: "size-5 enabled:checked:border-[1.4px]",
    dot: "size-2.5",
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
    <!-- 내부 change를 먼저(쓰는 쪽 @change보다 앞), checked·type은 뒤에 둬 쓰는 쪽 속성이 덮지 못하게 한다.
         이 순서가 동작을 정하므로 속성 순서 규칙을 이 요소에서만 끈다. -->
    <!-- eslint-disable vue/attributes-order -->
    <input
      ref="inputRef"
      @change="onChange"
      v-bind="inputAttrs($attrs)"
      :checked="checked"
      type="radio"
      :value="value"
      :class="[input, $slots.default ? 'my-0.75' : '', sizes[size].input]"
    />
    <!-- eslint-enable vue/attributes-order -->
    <span aria-hidden="true" :class="[dot, sizes[size].dot]" />
    <span
      v-if="$slots.default"
      :class="['col-start-2 row-start-1 text-text-bolder peer-disabled:text-text-disabled', sizes[size].label]"
    >
      <slot />
    </span>
  </label>
</template>
