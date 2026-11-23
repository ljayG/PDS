<script setup lang="ts">
import { computed, ref } from "vue";
import { Badge } from "./badge";
import type { AvatarSize } from "./avatar";

// @acme/ui의 Avatar(avatar.tsx)를 옮겼다. 사용자를 나타내는 작은 이미지이고 사용자 식별 용도로만 쓴다.
const {
  name,
  src,
  alt,
  size = "medium",
  badge,
} = defineProps<{
  /** 사람 이름. 이미지가 없으면 첫 글자를 보여 주고, 대체 텍스트의 기본값(예: "홍길동님 프로필 사진")이 된다. */
  name: string;
  /** 프로필 이미지 주소. 없거나 불러오지 못하면 이니셜을 보여 준다. */
  src?: string;
  /** 대체 텍스트. 기본은 "이름 + 님 프로필 사진". */
  alt?: string;
  size?: AvatarSize;
  /** 알림 배지의 스크린리더 문구(예: "새 알림"). 주면 xsmall, small은 점, medium 이상은 "N" 배지가 붙는다. */
  badge?: string;
}>();

// 값은 Figma PDS_v2 Avatar(11429:3365) 기준. 원형이 아니라 둥근 사각형이고 모서리는 크기별 Figma 값이다.
// Figma 정의가 없어 정한 것: 이미지가 없을 때 이니셜(이름 첫 글자)을 보여 주고, 글자 크기는 지름에 맞춰,
// 색은 배경(secondary-light)과 같은 계열의 text-secondary로 정했다.
const sizes: Record<AvatarSize, { box: string; initial: string }> = {
  xsmall: { box: "size-6 rounded-small", initial: "text-label-xsmall" },
  small: { box: "size-8 rounded-avatar-small", initial: "text-label-small" },
  medium: { box: "size-12 rounded-max", initial: "text-heading-xsmall" },
  large: { box: "size-14 rounded-avatar-large", initial: "text-heading-small" },
  xlarge: { box: "size-18 rounded-avatar-xlarge", initial: "text-heading-medium" },
};

// 배지(Figma): xsmall, small은 오른쪽 위 점, medium은 왼쪽 26px 기준 "N", large 이상은 오른쪽 위 -2px "N".
const badges: Record<AvatarSize, { type: "dot" | "status"; position: string }> = {
  xsmall: { type: "dot", position: "absolute top-0 right-0" },
  small: { type: "dot", position: "absolute top-0 right-0" },
  medium: { type: "status", position: "absolute -top-0.5 left-6.5" },
  large: { type: "status", position: "absolute -top-0.5 -right-0.5" },
  xlarge: { type: "status", position: "absolute -top-0.5 -right-0.5" },
};

// 불러오지 못한 주소를 기억한다. 주소가 바뀌면 failedSrc와 달라져 다시 이미지를 시도한다.
const failedSrc = ref<string>();
const label = computed(() => alt ?? `${name}님 프로필 사진`);
// 빈 문자열도 이미지 없음으로 본다.
const showImage = computed(() => Boolean(src) && src !== failedSrc.value);
const initial = computed(() => Array.from(name.trim())[0]?.toUpperCase());

function onError(): void {
  failedSrc.value = src;
}
</script>

<template>
  <span class="relative inline-flex shrink-0">
    <span
      :class="[
        'inline-flex items-center justify-center overflow-hidden bg-element-secondary-light',
        sizes[size].box,
      ]"
    >
      <img
        v-if="showImage"
        :alt="label"
        class="size-full object-cover"
        :src="src"
        @error="onError"
      >
      <span
        v-else
        :aria-label="label"
        :class="['font-semibold text-text-secondary', sizes[size].initial]"
        role="img"
      >{{ initial }}</span>
    </span>
    <Badge
      v-if="badge"
      :class="badges[size].position"
      :label="badge"
      :type="badges[size].type"
    />
  </span>
</template>
