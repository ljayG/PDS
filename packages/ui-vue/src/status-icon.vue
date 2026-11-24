<script setup lang="ts">
import type { MessageKind } from "./field";

// 상태 아이콘(16px 영역에 13.33px 원). 내부 조각이다(exports에 넣지 않는다). @acme/ui field-message.tsx의 StatusIcon.
// 원 색은 상태 색, 안쪽 기호는 흰색이다. warning은 삼각형이다. FieldMessage와 이후 Alert가 쓴다.
const { kind } = defineProps<{ kind: MessageKind | "warning" }>();

const iconColor: Record<MessageKind, string> = {
  hint: "text-text-subtle",
  info: "text-icon-information",
  error: "text-icon-danger",
  success: "text-icon-success",
};

// 채운 원 안의 흰 기호(13.33px 원 기준 좌표).
const glyphs: Record<Exclude<MessageKind, "hint">, string> = {
  // Figma icon/system-info의 점과 몸통 path 2개를 이었다.
  info: "M6.59948 4.96068C7.04131 4.96068 7.39948 4.60251 7.39948 4.16068C7.39948 3.71885 7.04131 3.36068 6.59948 3.36068C6.15765 3.36068 5.79948 3.71885 5.79948 4.16068C5.79948 4.60251 6.15765 4.96068 6.59948 4.96068Z M5.59948 5.62077C5.52584 5.62077 5.46615 5.68046 5.46615 5.7541V6.28743C5.46615 6.36107 5.52584 6.42077 5.59948 6.42077H6.06719C6.14083 6.42077 6.20052 6.48046 6.20052 6.5541V9.0625H5.46667C5.39303 9.0625 5.33333 9.1222 5.33333 9.19583V9.72917C5.33333 9.8028 5.39303 9.8625 5.46667 9.8625H7.86667C7.9403 9.8625 8 9.8028 8 9.72917V9.19583C8 9.1222 7.9403 9.0625 7.86667 9.0625H7.40052V5.7541C7.40052 5.68046 7.34083 5.62077 7.26719 5.62077H5.59948Z",
  error:
    "M5.04327 4.28967C4.83499 4.08139 4.4973 4.08139 4.28902 4.28967C4.08074 4.49795 4.08074 4.83564 4.28902 5.04392L5.91242 6.66732L4.29006 8.28967C4.08178 8.49795 4.08178 8.83564 4.29006 9.04392C4.49834 9.2522 4.83603 9.2522 5.04431 9.04392L6.66667 7.42157L8.28902 9.04392C8.4973 9.2522 8.83499 9.2522 9.04327 9.04392C9.25155 8.83564 9.25155 8.49795 9.04327 8.28967L7.42091 6.66732L9.04431 5.04392C9.25259 4.83564 9.25259 4.49795 9.04431 4.28967C8.83603 4.08139 8.49834 4.08139 8.29006 4.28967L6.66667 5.91307L5.04327 4.28967Z",
  success:
    "M9.16861 4.22632C9.4118 4.39251 9.47424 4.72437 9.30805 4.96757L6.57472 8.96757C6.48519 9.09859 6.34197 9.18293 6.18397 9.19769C6.02597 9.21245 5.86961 9.15608 5.75737 9.04391L4.08966 7.37724C3.88132 7.16903 3.88121 6.83134 4.08943 6.62299C4.29764 6.41465 4.63533 6.41454 4.84367 6.62276L6.0567 7.83503L8.42736 4.36577C8.59355 4.12257 8.92541 4.06014 9.16861 4.22632Z",
};

// Figma icon/system-warning(24 기준): 둥근 삼각형과 그 안의 흰 느낌표.
const warningShape =
  "M11.1704 2.49351C11.5391 1.8355 12.4609 1.8355 12.8296 2.49351L22.3702 19.5195C22.7389 20.1775 22.278 21 21.5406 21H2.45939C1.72195 21 1.26105 20.1775 1.62977 19.5195L11.1704 2.49351Z";
const warningGlyph =
  "M12.5 16C12.7761 16 13 16.2239 13 16.5V17.5C13 17.7761 12.7761 18 12.5 18H11.5C11.2239 18 11 17.7761 11 17.5V16.5C11 16.2239 11.2239 16 11.5 16H12.5ZM12.5 8C12.7761 8 13 8.22386 13 8.5V14.5C13 14.7761 12.7761 15 12.5 15H11.5C11.2239 15 11 14.7761 11 14.5V8.5C11 8.22386 11.2239 8 11.5 8H12.5Z";
</script>

<template>
  <svg
    v-if="kind === 'warning'"
    aria-hidden="true"
    class="size-4 shrink-0 text-icon-warning"
    fill="none"
    viewBox="0 0 24 24"
  >
    <path
      :d="warningShape"
      fill="currentColor"
    />
    <path
      class="fill-icon-inverse"
      :d="warningGlyph"
    />
  </svg>
  <svg
    v-else
    aria-hidden="true"
    :class="['size-4 shrink-0', iconColor[kind]]"
    fill="none"
    viewBox="-1.3333 -1.3333 16 16"
  >
    <template v-if="kind === 'hint'">
      <circle
        cx="6.6667"
        cy="6.6667"
        r="6.1"
        stroke="currentColor"
        stroke-width="1.1"
      />
      <path
        d="M6.6667 6V9.6M6.6667 3.9V4.4"
        stroke="currentColor"
        stroke-linecap="round"
        stroke-width="1.2"
      />
    </template>
    <template v-else>
      <circle
        cx="6.6667"
        cy="6.6667"
        fill="currentColor"
        r="6.6667"
      />
      <path
        class="fill-icon-inverse"
        clip-rule="evenodd"
        :d="glyphs[kind]"
        fill-rule="evenodd"
      />
    </template>
  </svg>
</template>
