<script setup lang="ts">
import type { IconData, IconShape, IconSize } from "@acme/icons";
import { computed } from "vue";

// @acme/ui의 Icon(icon.tsx)을 옮겼다. 색, 여백, 회전 같은 클래스는 class로 준다(Vue 속성 상속으로 svg에 붙는다).
// size를 주면 class에 크기 클래스(size-*)를 넣지 않는다(같은 속성이 겹친다).
// React의 IconPaths는 Calendar와 함께 쓰려고 뺀 조각이다. Vue에서는 쓰는 곳이 Icon뿐이라 여기에 둔다.
const { icon, size, label } = defineProps<{
  /** 아이콘 데이터. `@acme/icons`에서 가져온다(예: `import { close } from "@acme/icons"`). */
  icon: IconData;
  /**
   * 크기(px). Figma 디자인 스타일의 7단계. 생략하면 감싸는 쪽이 크기를 정한다(예: ButtonIcon).
   * ButtonIcon 안에서는 생략한다. ButtonIcon의 크기 규칙이 우선해 size의 크기는 무시되고 그림만 바뀐다.
   */
  size?: IconSize;
  /**
   * 의미가 있는 아이콘이면 이름을 준다(role="img"). 없으면 장식으로 보고 스크린리더에서 뺀다.
   * 이름은 aria-label이 아니라 label로 준다. aria-label을 직접 넘기면 aria-hidden이 남아 읽히지 않는다.
   */
  label?: string;
}>();

// Figma 디자인 스타일(아이콘 > 사이즈): 14, 16, 18, 20, 24, 32, 40px. 24x24 키라인 기준.
const sizeClasses: Record<IconSize, string> = {
  14: "size-3.5",
  16: "size-4",
  18: "size-4.5",
  20: "size-5",
  24: "size-6",
  32: "size-8",
  40: "size-10",
};

// 기준 그림: 24(키라인), 없으면 가장 큰 원본.
const baseOrder: readonly IconSize[] = [24, 40, 32, 20, 18, 16, 14];

function pickShape(data: IconData, wanted: IconSize | undefined): IconShape {
  const exact = wanted === undefined ? undefined : data[wanted];
  if (exact) return exact;
  for (const key of baseOrder) {
    const shape = data[key];
    if (shape) return shape;
  }
  throw new Error("아이콘 데이터에 그림이 없다.");
}

const shape = computed(() => pickShape(icon, size));
</script>

<template>
  <svg
    :aria-hidden="label ? undefined : true"
    :aria-label="label"
    :class="size ? sizeClasses[size] : undefined"
    fill="none"
    :role="label ? 'img' : undefined"
    :viewBox="shape.viewBox"
  >
    <path
      v-for="path in shape.paths"
      :key="path.d"
      :clip-rule="path.evenodd ? 'evenodd' : undefined"
      :d="path.d"
      fill="currentColor"
      :fill-rule="path.evenodd ? 'evenodd' : undefined"
    />
  </svg>
</template>
