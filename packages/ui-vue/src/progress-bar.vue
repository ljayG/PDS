<script setup lang="ts">
import { computed } from "vue";
import { clamp, motion, progressAttrs } from "./progress";
import type { ProgressProps } from "./progress";
import type { ProgressBarType } from "./progress-bar";

// @acme/ui의 ProgressBar(progress-bar.tsx)를 옮겼다. 시작과 끝이 분명한 작업의 진행률(Figma progress bar 9102:199942).
// 진행률을 모르면 Spinner를 쓴다(Figma 가이드). 트랙 element-primary-light, 채움 element-primary.
// large는 높이 6·radius full, fill은 높이 3·채움 오른쪽 끝만 radius min(4).
// Figma 정의가 없어 정한 것(사용자 확인):
// - Figma 안쪽 여백(large 좌우 24·위아래 4, fill 위아래 4)은 넣지 않는다. 여백은 쓰는 쪽이 class로 준다.
// - % 글자는 그리지 않는다. 100%가 되면 숨기고 완료 안내를 하는 것도 쓰는 쪽이 한다(가이드).
const {
  value,
  type = "large",
  ariaLabel,
  ariaLabelledby,
} = defineProps<ProgressProps & { type?: ProgressBarType }>();

const tracks: Record<ProgressBarType, { track: string; bar: string }> = {
  large: { track: "h-1.5 rounded-full", bar: "rounded-full" },
  fill: { track: "h-0.75", bar: "rounded-r-min" },
};

const percent = computed(() => clamp(value));
</script>

<template>
  <div
    v-bind="progressAttrs(percent, ariaLabel, ariaLabelledby)"
    :class="['w-full overflow-hidden bg-element-primary-light', tracks[type].track]"
  >
    <div
      :class="['h-full bg-element-primary transition-[width]', motion, tracks[type].bar]"
      :style="{ width: `${percent}%` }"
    />
  </div>
</template>
