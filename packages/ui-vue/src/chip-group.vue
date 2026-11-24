<script setup lang="ts">
import { computed, provide, ref, useId } from "vue";
import { chipGroupKey } from "./chip-context";
import type { ChipGroupType, ChipIndicator, ChipSize } from "./chip";

// @acme/ui의 ChipGroup(chip.tsx)을 옮겼다. 선택형 칩(Chip, ChipCard)을 자식으로 묶고 선택 값을 v-model로 관리한다(사용자 결정).
//   <ChipGroup v-model="region" type="single" aria-label="이용 지역"><Chip value="서울">서울</Chip></ChipGroup>
// - single은 v-model이 string이고 radiogroup(방향키로 이동, 선택은 브라우저 기본 동작)이다.
//   multi는 v-model이 string[](선택한 순서)이고 group이다. 이미 선택된 single 칩을 다시 눌러도 값은 그대로다.
// - 칩에는 provide/inject로 상태를 나눈다(chip-context.ts).
// - 그룹 이름을 스크린리더가 읽도록 aria-label이나 aria-labelledby를 꼭 준다. 속성 상속으로 바깥 div에 붙는다.
//   class는 여백, 정렬 같은 레이아웃용이다. 기본이 줄바꿈되는 가로 배치(flex flex-wrap gap-2)라 display, gap은 덮어쓸 수 없다.
// - 포커스는 focus()로만 연다. 선택된 칩(없으면 첫 활성 칩)으로 옮긴다. 칩 하나하나는 포커스를 열지 않는다(사용자 결정).
const model = defineModel<string | string[]>();

const {
  type,
  size = "large",
  indicator = "border",
  disabled = false,
  name,
} = defineProps<{
  type: ChipGroupType;
  /** 칩(Chip) 크기. 카드(ChipCard)에는 적용되지 않는다. */
  size?: ChipSize;
  /** single일 때 선택 표시 방식. multi는 항상 체크로 표시한다. */
  indicator?: ChipIndicator;
  /** 그룹 안의 칩을 모두 비활성으로 만든다. */
  disabled?: boolean;
  /** 네이티브 input(radio, checkbox)의 name. 생략하면 만든다. form으로 보낼 때 준다. */
  name?: string;
}>();

defineSlots<{ default?: () => unknown }>();

const generatedName = useId();

const selected = computed<string[]>(() => {
  if (model.value === undefined) return [];
  return Array.isArray(model.value) ? model.value : [model.value];
});

function toggle(value: string): void {
  if (type === "multi") {
    model.value = selected.value.includes(value)
      ? selected.value.filter((item) => item !== value)
      : [...selected.value, value];
    return;
  }
  if (selected.value[0] === value) return;
  model.value = value;
}

provide(chipGroupKey, {
  get multi() {
    return type === "multi";
  },
  get name() {
    return name ?? generatedName;
  },
  get size() {
    return size;
  },
  get indicator() {
    return indicator;
  },
  get disabled() {
    return disabled;
  },
  isSelected: (value) => selected.value.includes(value),
  toggle,
});

const rootRef = ref<HTMLDivElement>();

// 포커스는 focus()로만 연다. 선택된 칩, 없으면 첫 활성 칩으로 옮긴다. 칩의 input은 그룹 안에서만 찾는다.
defineExpose({
  focus: (options?: FocusOptions) => {
    const inputs = Array.from(rootRef.value?.querySelectorAll("input") ?? []).filter((input) => !input.disabled);
    (inputs.find((input) => input.checked) ?? inputs[0])?.focus(options);
  },
});
</script>

<template>
  <div ref="rootRef" class="flex flex-wrap gap-2" :role="type === 'multi' ? 'group' : 'radiogroup'">
    <slot />
  </div>
</template>
