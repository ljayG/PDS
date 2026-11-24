<script setup lang="ts">
import { computed } from "vue";
import CheckMark from "./check-mark.vue";
import { chipInputBase, useChipGroup } from "./chip-context";
import type { ChipCardLayout } from "./chip";

// @acme/ui의 ChipCard(chip.tsx)를 옮겼다. 이미지와 라벨을 담은 카드형 선택 칩(Figma chip__card)이고 ChipGroup 안에서 쓴다.
// - 라벨은 기본 slot(grid는 한 줄을 넘으면 말줄임), 이미지 영역은 image slot(grid 80x48px, list 36x36px에 꽉 차게),
//   라벨 아래 보조 문구는 description slot(list에서만 표시)이다.
// - class는 여백, 정렬 같은 레이아웃용이다. 속성 상속으로 바깥 label에 붙는다.
// - 선택은 그룹 v-model이 정한다. 포커스는 ChipGroup의 focus()로 연다(카드는 노출하지 않음, 사용자 결정).
// 값은 Figma PDS_v2 chip__card(11159:41562) 기준. radius 16, 선택 테두리 1.4px(스케일이 없어 직접 적음).
// grid는 기본으로 남은 폭을 나눠 갖고(최소 100px, 390px 화면에 3개), list는 한 줄 전체를 쓴다(최소 240px).
// Figma 정의가 없어 정한 것: hover, pressed는 없고, 비활성은 Chip과 같은 회색 규칙을 쓴다. 선택 배경은 없다.
const {
  value,
  layout = "grid",
  showCheck = true,
  disabled: cardDisabled = false,
} = defineProps<{
  /** 그룹 안에서 이 카드를 구분하는 값. */
  value: string;
  layout?: ChipCardLayout;
  /** 체크 표시 여부(Figma `multi`). 끄면 선택은 테두리로만 보인다. */
  showCheck?: boolean;
  disabled?: boolean;
}>();

const slots = defineSlots<{
  default?: () => unknown;
  image?: () => unknown;
  description?: () => unknown;
}>();

const group = useChipGroup("ChipCard");

const layouts: Record<ChipCardLayout, string> = {
  grid: "flex min-w-25 flex-1 flex-col gap-1 p-3",
  list: "flex w-full min-w-60 items-center gap-4 p-4",
};

const checked = computed(() => group.isSelected(value));
const disabled = computed(() => group.disabled || cardDisabled);
const labelColor = computed(() => (disabled.value ? "text-text-disabled" : "text-text-basic"));

const border = computed(() => {
  if (disabled.value) return "border-border-disabled";
  return checked.value ? "border-[1.4px] border-border-primary" : "border-border-neutral-light";
});
</script>

<template>
  <label :class="['relative rounded-max border transition-colors duration-200', layouts[layout], border]">
    <input
      :checked="checked"
      :class="[chipInputBase, 'rounded-max']"
      :disabled="disabled"
      :name="group.name"
      :type="group.multi ? 'checkbox' : 'radio'"
      :value="value"
      @change="group.toggle(value)"
    />
    <template v-if="layout === 'grid'">
      <span v-if="showCheck" class="flex justify-end">
        <CheckMark :checked="checked" :disabled="disabled" :size="16" />
      </span>
      <span class="flex flex-col items-center gap-3">
        <span v-if="slots.image" class="h-12 w-20 overflow-hidden [&>*]:size-full"><slot name="image" /></span>
        <span :class="['w-full truncate text-center text-label-small', labelColor]"><slot /></span>
      </span>
    </template>
    <template v-else>
      <span v-if="slots.image" class="size-9 shrink-0 overflow-hidden [&>*]:size-full"><slot name="image" /></span>
      <span class="flex min-w-0 flex-1 flex-col gap-0.5">
        <span :class="['text-label-medium', labelColor]"><slot /></span>
        <span
          v-if="slots.description"
          :class="['text-label-xsmall', disabled ? 'text-text-disabled' : 'text-text-subtle']"
        >
          <slot name="description" />
        </span>
      </span>
      <CheckMark v-if="showCheck" :checked="checked" :disabled="disabled" :size="20" />
    </template>
  </label>
</template>
