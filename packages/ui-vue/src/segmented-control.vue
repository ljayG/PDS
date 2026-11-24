<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useId, watch } from "vue";
import type { SegmentedControlOption, SegmentedControlType } from "./segmented-control";

// @acme/ui의 SegmentedControl(segmented-control.tsx)을 옮겼다. 선택 값은 v-model(string)이다.
// - 그룹 이름이 필요해 aria-label이나 aria-labelledby를 꼭 준다. 속성 상속으로 바깥 radiogroup에 붙는다(class도 같다).
// - 포커스는 focus()로만 연다. 선택된 항목(없으면 첫 활성 항목)으로 옮긴다(CLAUDE.md Vue 규칙, 묶음은 자리를 컴포넌트가 정함).
// 값은 Figma PDS_v2 Segmented Control(11431:35934) 기준. Figma 정의가 없어 정한 것은 React 쪽 주석과 같다
// (미끄러지는 흰 선택 표시, hover 없음, pressed 배경, overflow clip 안 함).
const model = defineModel<string>();

const {
  options,
  type = "block",
  disabled = false,
  name,
} = defineProps<{
  /** 2~4개를 권장한다(Figma 가이드). 많으면 Select나 Tabs를 쓴다. */
  options: SegmentedControlOption[];
  /** `block`은 부모 폭을 채우고 항목 폭이 같다. `inline`은 항목이 글자 폭만큼이다. */
  type?: SegmentedControlType;
  /** 전체를 비활성화한다. 항목 하나만 막으려면 option의 `disabled`를 쓴다. */
  disabled?: boolean;
  /** 네이티브 radio의 name. 생략하면 만든다. form으로 보낼 때 준다. */
  name?: string;
}>();

const types: Record<SegmentedControlType, { box: string; item: string; radius: string; text: string }> = {
  block: {
    box: "flex w-full rounded-large",
    item: "h-10 flex-1",
    radius: "rounded-medium",
    text: "text-label-medium",
  },
  inline: {
    box: "inline-flex rounded-medium",
    item: "h-8 shrink-0",
    radius: "rounded-small",
    text: "text-label-small",
  },
};

const generatedName = useId();
const style = computed(() => types[type]);
const selectedIndex = computed(() => options.findIndex((option) => option.value === model.value));

const boxRef = ref<HTMLDivElement>();
// v-for 안의 ref 배열은 순서가 보장되지 않아 index로 직접 채운다. 화면을 다시 그리지 않으므로 반응형이 아니다.
const itemRefs: (HTMLLabelElement | null)[] = [];

// 선택 표시는 잰 값이 생길 때 처음 그려지므로 처음에는 전환 없이 그 자리에 놓인다.
const indicator = ref<{ left: number; width: number } | null>(null);

function measure(): void {
  const item = itemRefs[selectedIndex.value];
  const next = item ? { left: item.offsetLeft, width: item.offsetWidth } : null;
  const prev = indicator.value;
  if (prev?.left === next?.left && prev?.width === next?.width) return;
  indicator.value = next;
}

// 선택이나 항목이 바뀌면 화면을 고친 뒤 다시 잰다(inline은 선택 글자가 굵어져 폭이 바뀐다).
watch([selectedIndex, () => options, () => type], measure, { flush: "post" });

// 부모 폭이 바뀌면(block) 다시 잰다. 처음 그린 뒤에도 한 번 잰다.
let observer: ResizeObserver | undefined;
onMounted(() => {
  measure();
  if (!boxRef.value) return;
  observer = new ResizeObserver(measure);
  observer.observe(boxRef.value);
});
onBeforeUnmount(() => {
  observer?.disconnect();
});

// 포커스는 focus()로만 연다. 선택된 항목, 없으면 첫 활성 항목으로 옮긴다(ChipGroup과 같은 방식).
defineExpose({
  focus: (focusOptions?: FocusOptions) => {
    const inputs = Array.from(boxRef.value?.querySelectorAll("input") ?? []).filter((input) => !input.disabled);
    (inputs.find((input) => input.checked) ?? inputs[0])?.focus(focusOptions);
  },
});

function textColor(checked: boolean, itemDisabled: boolean): string {
  if (itemDisabled) return "text-text-disabled";
  return checked ? "font-semibold text-text-basic" : "text-text-subtle";
}
</script>

<template>
  <div ref="boxRef" :class="['relative gap-1 bg-surface-neutral-subtler p-1', style.box]" role="radiogroup">
    <span
      v-if="indicator"
      aria-hidden="true"
      :class="[
        'pointer-events-none absolute inset-y-1 bg-action-default shadow-segmented',
        'transition-[left,width] duration-200 motion-reduce:transition-none',
        style.radius,
      ]"
      :style="{ left: `${indicator.left}px`, width: `${indicator.width}px` }"
    />
    <label
      v-for="(option, index) in options"
      :key="option.value"
      :ref="(element) => (itemRefs[index] = element as HTMLLabelElement | null)"
      :class="['relative flex min-w-12 items-center justify-center px-2', style.item, style.text]"
    >
      <input
        :checked="option.value === model"
        :class="[
          'absolute inset-0 cursor-pointer appearance-none transition-colors duration-200',
          'enabled:active:not-checked:bg-action-neutral-pressed disabled:cursor-not-allowed',
          style.radius,
        ]"
        :disabled="disabled || Boolean(option.disabled)"
        :name="name ?? generatedName"
        type="radio"
        :value="option.value"
        @change="model = option.value"
      />
      <span
        :class="[
          'pointer-events-none relative whitespace-nowrap transition-colors duration-200',
          textColor(option.value === model, disabled || Boolean(option.disabled)),
        ]"
      >
        {{ option.label }}
      </span>
    </label>
  </div>
</template>
