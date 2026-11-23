<script setup lang="ts">
import { xSmall, type IconSize } from "@acme/icons";
import { Icon } from "./icon";
import type { TagSize } from "./tag";

// @acme/ui의 TagSorting(tag.tsx)을 옮겼다. 최근 검색어, 적용한 필터처럼 지울 수 있는 태그(Figma tag__sorting 9227:58380).
// 글자와 x는 각각 따로 눌리는 버튼이다. 둘 다 없으면 표시만 하는 태그가 되며 hover 효과도 없다.
// - 글자는 text prop으로 받는다. 삭제 버튼의 이름(예: "환율 삭제")에도 쓰여 slot으로는 받을 수 없다(사용자 확인).
// - @click을 주면 글자가 버튼이 되고, @delete를 주면 x 버튼이 표시된다(Figma `Delete`).
//   리스너가 있는지 알아야 해서 onClick, onDelete를 props로 받는다(Vue는 @click을 이 props에 연결한다).
//   수식어 없이 @click, @delete로 준다. @click.once처럼 수식어를 붙이면 props에 걸리지 않고 바깥 span에 붙는다.
// 포커스는 Figma에 정의가 없어 브라우저 기본 포커스 링을 쓴다.
const {
  text,
  size = "large",
  onClick,
  onDelete,
} = defineProps<{
  /** 태그 글자. 삭제 버튼의 접근 가능한 이름(예: "환율 삭제")에도 쓰인다. */
  text: string;
  size?: TagSize;
  /** 태그 글자를 눌렀을 때(예: 다시 검색). 주면 글자가 버튼이 되고, 생략하면 글자만 표시한다. */
  onClick?: (_event: MouseEvent) => void;
  /** 오른쪽 x를 눌렀을 때. 주면 x 버튼이 표시된다. */
  onDelete?: (_event: MouseEvent) => void;
}>();

// 기본은 흰 배경 + 1px 테두리, hover와 pressed는 테두리 없이 배경만 바뀐다(테두리는 투명으로 두어 크기를 유지한다).
// Figma 정의가 없어 정한 것:
// - 삭제 버튼이 없으면 오른쪽 여백을 왼쪽과 같게 한다(Figma는 x 자리를 뺀 좁은 오른쪽 여백만 있다).
// - small은 Figma 세로 padding(8px)이 높이(24px)보다 커서 세로 padding 없이 높이로 맞춘다.
const base =
  "inline-flex shrink-0 items-center gap-0.5 whitespace-nowrap rounded-full border " +
  "border-border-neutral-light bg-action-default text-text-basic transition-colors duration-200";

const interactiveClass =
  "hover:border-transparent hover:bg-action-neutral-hover " +
  "active:border-transparent active:bg-action-neutral-pressed";

// 삭제(x)는 Figma icon/x_small을 칸 크기(18/16/14)로 줄여 쓴다.
const sizes: Record<TagSize, { box: string; withDelete: string; withoutDelete: string; icon: IconSize }> = {
  large: { box: "h-10 pl-4 text-label-medium", withDelete: "pr-2.5", withoutDelete: "pr-4", icon: 18 },
  medium: { box: "h-8 pl-3 text-label-small", withDelete: "pr-2", withoutDelete: "pr-3", icon: 16 },
  small: { box: "h-6 pl-2 text-label-xsmall", withDelete: "pr-1", withoutDelete: "pr-2", icon: 14 },
};
</script>

<template>
  <span
    :class="[
      base,
      sizes[size].box,
      onDelete ? sizes[size].withDelete : sizes[size].withoutDelete,
      onClick || onDelete ? interactiveClass : '',
    ]"
  >
    <button
      v-if="onClick"
      class="cursor-pointer"
      type="button"
      @click="onClick"
    >
      {{ text }}
    </button>
    <span v-else>{{ text }}</span>
    <button
      v-if="onDelete"
      :aria-label="`${text} 삭제`"
      class="inline-flex shrink-0 cursor-pointer text-icon-gray-light"
      type="button"
      @click="onDelete"
    >
      <Icon
        :icon="xSmall"
        :size="sizes[size].icon"
      />
    </button>
  </span>
</template>
