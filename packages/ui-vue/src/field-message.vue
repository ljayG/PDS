<script setup lang="ts">
import type { MessageKind } from "./field";
import StatusIcon from "./status-icon.vue";

// 상태 아이콘과 메시지 한 줄. 내부 조각이다(exports에 넣지 않는다). @acme/ui field-message.tsx의 FieldMessage.
// 입력 필드(aria-describedby용 id)와 이후 Alert inline(role)이 쓴다. 메시지 글자는 text prop이나 기본 slot으로 준다.
const { kind, text } = defineProps<{
  kind: MessageKind;
  text?: string;
}>();

defineSlots<{ default?: () => unknown }>();

const textColor: Record<MessageKind, string> = {
  hint: "text-text-subtle",
  // 파란 안내(Figma alert info).
  info: "text-text-information",
  error: "text-text-danger",
  success: "text-text-success",
};
</script>

<template>
  <p :class="['flex items-start gap-1 text-label-xsmall', textColor[kind]]">
    <span class="flex items-center pt-0.5">
      <StatusIcon :kind="kind" />
    </span>
    <span class="min-w-0 flex-1 break-words"
      ><slot>{{ text }}</slot></span
    >
  </p>
</template>
