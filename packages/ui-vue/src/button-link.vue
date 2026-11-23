<script setup lang="ts">
import { useAttrs } from "vue";
import type { ButtonLinkSize, ButtonLinkVariant } from "./button-link";

// @acme/ui의 ButtonLink(button-link.tsx)를 옮겼다. 새 창 아이콘 같은 아이콘은 right-icon slot이다.
// href는 신뢰할 수 없는 값(사용자 입력, 외부 데이터)이면 쓰는 쪽에서 검증한다(javascript: 등). Vue는 막지 않는다.
// 링크에는 disabled 속성이 없어 비활성이면 href를 지우고 aria-disabled로 표시한다.
// 비활성 상태는 쓰는 쪽이 넘긴 tabindex, role, click 리스너보다 우선한다. 리스너는 Vue가 합쳐 버리므로
// 속성 상속을 끄고 직접 걸러 붙인다.
defineOptions({ inheritAttrs: false });

const {
  href,
  variant = "default",
  size = "large",
  disabled = false,
} = defineProps<{
  href?: string;
  variant?: ButtonLinkVariant;
  size?: ButtonLinkSize;
  disabled?: boolean;
}>();

defineSlots<{
  default: () => unknown;
  "right-icon"?: () => unknown;
}>();

const attrs = useAttrs();

// href가 없는 <a>는 링크 role을 잃으므로 비활성일 때 role="link"를 유지한다.
// click 리스너는 수식어가 붙은 키(onClickOnce, onClickCapture)까지 함께 뺀다.
function linkAttrs(): Record<string, unknown> {
  if (!disabled) return attrs;
  const rest = Object.fromEntries(Object.entries(attrs).filter(([key]) => !key.startsWith("onClick")));
  return { ...rest, role: "link", tabindex: -1 };
}

// 값은 Figma PDS_v2 Button__link 기준. Tailwind가 스캔하므로 클래스는 완전한 문자열로 적는다.
// hovered / pressed / visited 색은 type(default, subtle)과 무관하게 같다.
const base =
  "inline-flex items-center cursor-pointer border border-transparent px-0.5 underline decoration-from-font " +
  "hover:text-link-hover active:text-link-pressed visited:text-link-visited " +
  "aria-disabled:pointer-events-none aria-disabled:text-text-disabled";

const variants: Record<ButtonLinkVariant, string> = {
  default: "text-link-default",
  subtle: "text-text-basic",
};

const sizes: Record<ButtonLinkSize, { link: string; icon: string }> = {
  large: {
    link: "gap-1 rounded-small text-body-large",
    icon: "inline-flex shrink-0 size-5 [&>svg]:size-full",
  },
  medium: {
    link: "gap-1 rounded-xsmall text-body-medium",
    icon: "inline-flex shrink-0 size-4.5 [&>svg]:size-full",
  },
  small: {
    link: "gap-0.5 rounded-xsmall text-body-small",
    icon: "inline-flex shrink-0 size-4 [&>svg]:size-full",
  },
};
</script>

<template>
  <a
    v-bind="linkAttrs()"
    :aria-disabled="disabled || undefined"
    :class="[base, variants[variant], sizes[size].link]"
    :href="disabled ? undefined : href"
  >
    <slot />
    <span
      v-if="$slots['right-icon']"
      :class="sizes[size].icon"
    >
      <slot name="right-icon" />
    </span>
  </a>
</template>
