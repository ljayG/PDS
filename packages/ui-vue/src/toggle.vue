<script setup lang="ts">
import { computed, ref } from "vue";
import type { ToggleSize } from "./toggle";
import { inputAttrs } from "./input-attrs";

// @acme/ui의 Toggle(toggle.tsx)을 옮겼다. 켜짐 여부는 v-model(boolean)이다.
// 의미는 네이티브 checkbox에 role="switch"를 줘서 스위치로 전달한다.
// - icon: 켜졌을 때 체크 아이콘을 표시한다(Figma Type=icon). medium, small만 정의돼 있다.
//   생략하면 아이콘 없는 형태이고 기본 크기는 large다. icon이면 기본 크기는 medium이다.
//   React는 icon과 large를 함께 쓰지 못하게 타입으로 막지만, Vue props는 한 목록이라 주석으로 둔다.
// - 라벨은 기본 slot이다. 라벨 없이 단독으로 쓰면 aria-label이나 aria-labelledby를 꼭 준다.
// - class와 style은 바깥 label에, 나머지 속성(name, required, aria-*, 리스너)은 input에 붙는다(input-attrs.ts).
// 값은 Figma PDS_v2 Toggle 기준. 전환(0.2s)은 Figma 정의가 아니라 추가한 값이다.
defineOptions({ inheritAttrs: false });

const checked = defineModel<boolean>({ default: false });

const { icon = false, size } = defineProps<{
  icon?: boolean;
  size?: ToggleSize;
}>();

defineSlots<{ default?: () => unknown }>();

const inputRef = ref<HTMLInputElement>();
// 포커스는 focus()로만 연다. input 요소는 내보내지 않는다(DOM을 직접 바꾸면 v-model 값과 어긋난다). CLAUDE.md Vue 규칙 참고.
defineExpose({ focus: (options?: FocusOptions) => inputRef.value?.focus(options) });

const track =
  "peer col-start-1 row-start-1 cursor-pointer appearance-none rounded-full " +
  "transition-colors duration-200 " +
  "disabled:cursor-not-allowed";
// none: 꺼짐은 회색 트랙, 켜짐은 보라색 트랙.
const trackPlain = "bg-element-neutral-light enabled:checked:bg-element-primary disabled:bg-element-disabled";
// icon: 꺼짐은 회색 테두리 트랙, 켜짐은 보라색 트랙. 켜짐과 disabled의 테두리는 트랙과 같은 색이다.
const trackIcon =
  "border border-element-neutral bg-transparent " +
  "enabled:checked:border-element-primary enabled:checked:bg-element-primary " +
  "disabled:border-element-disabled disabled:bg-element-disabled";

const handle =
  "pointer-events-none col-start-1 row-start-1 ml-0.5 self-center justify-self-start rounded-full " +
  "transition-all duration-200 " +
  "peer-checked:peer-enabled:bg-element-white-static peer-disabled:bg-element-white";
// 켜짐 핸들의 그림자는 none 타입에만 있다.
const handlePlain = "bg-element-white peer-checked:peer-enabled:shadow-toggle-handle";
const handleIcon = "bg-element-neutral-light";

const iconBase =
  "pointer-events-none col-start-1 row-start-1 self-center justify-self-start " +
  "fill-current text-element-white opacity-0 transition-opacity duration-200 " +
  "peer-checked:opacity-100 peer-disabled:text-element-neutral";

const sizes: Record<
  ToggleSize,
  { track: string; handle: string; icon: string; iconViewBox: string; iconPath: string; label: string }
> = {
  large: {
    track: "h-7.5 w-12",
    handle: "size-6.5 peer-checked:translate-x-4.5",
    // 아이콘 타입은 large가 정의돼 있지 않다.
    icon: "",
    iconViewBox: "",
    iconPath: "",
    label: "text-label-large",
  },
  medium: {
    track: "h-6 w-10",
    handle: "size-5 peer-checked:translate-x-4",
    icon: "ml-1 size-3",
    iconViewBox: "0 0 12 12",
    iconPath:
      "M10.0706 2.51308C9.80164 2.31946 9.42667 2.3805 9.23305 2.64942L5.29219 8.12283L2.66754 5.90197C2.41457 5.68792 2.03599 5.71947 1.82194 5.97243C1.60789 6.2254 1.63944 6.60399 1.89241 6.81803L5.01241 9.45803C5.1401 9.56608 5.30711 9.61592 5.47314 9.59552C5.63917 9.57512 5.78915 9.48634 5.88689 9.35058L10.2069 3.35058C10.4005 3.08166 10.3395 2.7067 10.0706 2.51308Z",
    label: "text-label-medium",
  },
  small: {
    track: "h-5 w-8",
    handle: "size-4 peer-checked:translate-x-3",
    icon: "ml-0.75 size-2.5",
    iconViewBox: "0 0 10 10",
    iconPath:
      "M8.39213 2.09423C8.16803 1.93288 7.85556 1.98375 7.69421 2.20785L4.41016 6.76903L2.22295 4.91831C2.01214 4.73994 1.69665 4.76623 1.51828 4.97703C1.33991 5.18783 1.3662 5.50332 1.577 5.68169L4.177 7.88169C4.28342 7.97174 4.42259 8.01327 4.56095 7.99627C4.69931 7.97927 4.82429 7.90528 4.90574 7.79215L8.50574 2.79215C8.66709 2.56805 8.61623 2.25558 8.39213 2.09423Z",
    label: "text-label-small",
  },
};

const style = computed(() => sizes[size ?? (icon ? "medium" : "large")]);
</script>

<template>
  <label
    :class="['inline-grid grid-flow-col items-center justify-start gap-x-2 has-disabled:cursor-not-allowed', $attrs.class]"
    :style="$attrs.style"
  >
    <!-- role·type은 v-bind 뒤에 둬 쓰는 쪽 속성이 덮지 못하게 한다. -->
    <input
      ref="inputRef"
      v-model="checked"
      v-bind="inputAttrs($attrs)"
      role="switch"
      type="checkbox"
      :class="[track, icon ? trackIcon : trackPlain, style.track]"
    >
    <span
      aria-hidden="true"
      :class="[handle, icon ? handleIcon : handlePlain, style.handle]"
    />
    <svg
      v-if="icon && style.iconPath"
      aria-hidden="true"
      :class="[iconBase, style.icon]"
      :viewBox="style.iconViewBox"
    >
      <path
        clip-rule="evenodd"
        :d="style.iconPath"
        fill-rule="evenodd"
      />
    </svg>
    <span
      v-if="$slots.default"
      :class="['col-start-2 row-start-1 text-text-basic peer-disabled:text-text-disabled', style.label]"
    >
      <slot />
    </span>
  </label>
</template>
