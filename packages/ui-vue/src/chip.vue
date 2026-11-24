<script setup lang="ts">
import { computed } from "vue";
import CheckMark from "./check-mark.vue";
import { chipInputBase, useChipGroup } from "./chip-context";
import type { ChipSize } from "./chip";

// @acme/ui의 Chip(chip.tsx)을 옮겼다. 라벨형 선택 칩(Figma chip__unit)이고 ChipGroup 안에서 쓴다. 폭은 글자에 맞춘다.
// - 라벨은 기본 slot, 라벨 오른쪽 아이콘은 icon slot, 선택됐을 때 바꿔 보일 아이콘(예: 채워진 하트)은 checked-icon slot이다.
//   아이콘(svg)은 칩 크기에 맞춰지고 색은 글자색(currentColor)을 따른다. 장식용이라 스크린리더는 읽지 않는다.
// - class는 여백, 정렬 같은 레이아웃용이다(예: 균등 분할은 flex-1). 속성 상속으로 바깥 label에 붙는다. 크기와 색은 그룹 props로 바꾼다.
// - 선택은 그룹 v-model이 정한다. 포커스는 ChipGroup의 focus()로 연다(칩은 노출하지 않음, 사용자 결정).
// 값은 Figma PDS_v2 chip__unit(317:5069, 306:26726) 기준. 아이콘(체크, 슬롯)은 large 18, medium 16, small 14px.
// Figma 정의가 없어 정한 것은 React 쪽 주석과 같다(선택 안 된 칩 hover·pressed, single checked 테두리 1.2px).
const { value, disabled: chipDisabled = false } = defineProps<{
  /** 그룹 안에서 이 칩을 구분하는 값. */
  value: string;
  disabled?: boolean;
}>();

const slots = defineSlots<{
  default?: () => unknown;
  icon?: () => unknown;
  "checked-icon"?: () => unknown;
}>();

const group = useChipGroup("Chip");

const sizes: Record<ChipSize, { box: string; radius: string; icon: string; check: 14 | 16 | 18 }> = {
  large: { box: "h-12 gap-1 px-3 text-label-medium", radius: "rounded-large", icon: "size-4.5", check: 18 },
  medium: { box: "h-10 gap-1 px-2.5 text-label-small", radius: "rounded-medium", icon: "size-4", check: 16 },
  small: { box: "h-8 gap-0.5 px-2 text-label-xsmall", radius: "rounded-small", icon: "size-3.5", check: 14 },
};

const style = computed(() => sizes[group.size]);
const checked = computed(() => group.isSelected(value));
const disabled = computed(() => group.disabled || chipDisabled);
const check = computed(() => group.multi || group.indicator === "check");

const tone = computed(() => {
  if (disabled.value) return "border-border-disabled text-text-disabled";
  if (checked.value) {
    return check.value
      ? "border-border-primary bg-action-primary-selected text-text-primary"
      : "border-[1.2px] border-border-neutral-darker text-text-basic";
  }
  return [
    "border-border-neutral hover:bg-action-neutral-hover active:bg-action-neutral-pressed",
    check.value ? "text-text-basic" : "text-text-subtler",
  ].join(" ");
});

const chipBase =
  "relative inline-flex items-center justify-center whitespace-nowrap border transition-colors duration-200";
</script>

<template>
  <label :class="[chipBase, style.box, style.radius, tone]">
    <input
      :checked="checked"
      :class="[chipInputBase, style.radius]"
      :disabled="disabled"
      :name="group.name"
      :type="group.multi ? 'checkbox' : 'radio'"
      :value="value"
      @change="group.toggle(value)"
    />
    <CheckMark v-if="check" :checked="checked" :disabled="disabled" :size="style.check" />
    <span><slot /></span>
    <span
      v-if="slots.icon || (checked && slots['checked-icon'])"
      aria-hidden="true"
      :class="['inline-flex shrink-0 [&>svg]:size-full', style.icon]"
    >
      <slot v-if="checked && slots['checked-icon']" name="checked-icon" />
      <slot v-else name="icon" />
    </span>
  </label>
</template>
