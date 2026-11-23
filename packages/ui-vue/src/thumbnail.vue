<script setup lang="ts">
import { computed, ref } from "vue";
import type { ThumbnailRatio } from "./thumbnail";

// @acme/ui의 Thumbnail(thumbnail.tsx)을 옮겼다. 이미지(비디오라면 대표 이미지)를 정해진 비율로 보여 준다.
// 값은 Figma PDS_v2_leejw Thumbnail(11431:63433) 기준. 모서리는 직각이고 이미지는 object-fit cover로 채운다.
// Figma 정의가 없어 정한 것(사용자 확인):
// - 가이드 글에만 있는 3:4(세로형)도 지원한다.
// - 이미지가 없거나 불러오지 못하면 면 색(surface-neutral-subtler)만 칠한 빈 박스를 보여 준다.
// - 누르는 동작은 쓰는 쪽이 링크나 버튼으로 감싼다. 그래서 링크·버튼 안에 둘 수 있게 span으로 그린다.
// 블록 요소라 보통 부모 폭을 채우고, flex 안에서는 class로 폭(예: w-30)을 준다.
const {
  src,
  alt,
  ratio = "1:1",
} = defineProps<{
  /** 이미지 주소. 없거나 불러오지 못하면 빈 회색 박스를 보여 준다. */
  src?: string;
  /** 대체 텍스트. 옆 글자가 같은 내용을 말하는 장식 이미지면 ""를 준다. */
  alt: string;
  /** 가로:세로 비율. 기본 1:1. 폭은 부모를 따르고 높이는 비율로 정해진다. */
  ratio?: ThumbnailRatio;
}>();

const ratios: Record<ThumbnailRatio, string> = {
  "1:1": "aspect-square",
  "4:3": "aspect-4/3",
  "16:9": "aspect-video",
  "3:4": "aspect-3/4",
};

// 불러오지 못한 주소를 기억한다. 주소가 바뀌면 다시 이미지를 시도한다(Avatar와 같은 방식).
const failedSrc = ref<string>();
// 빈 문자열도 이미지 없음으로 본다.
const showImage = computed(() => Boolean(src) && src !== failedSrc.value);
// 이미지가 없을 때도 대체 텍스트는 읽히게 한다. 장식(alt "")이면 숨긴다.
const emptyAttrs = computed(() => {
  if (showImage.value) return {};
  return alt ? { "aria-label": alt, role: "img" } : { "aria-hidden": true };
});

function onError(): void {
  failedSrc.value = src;
}
</script>

<template>
  <span
    :class="['block overflow-hidden bg-surface-neutral-subtler', ratios[ratio]]"
    v-bind="emptyAttrs"
  >
    <img
      v-if="showImage"
      :alt="alt"
      class="size-full object-cover"
      :src="src"
      @error="onError"
    >
  </span>
</template>
