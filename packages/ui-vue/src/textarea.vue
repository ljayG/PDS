<script setup lang="ts">
import { computed, nextTick, ref, useId } from "vue";
import { fieldBox, fieldControlText, joinIds, pickMessage, syncValue } from "./field";
import FieldMessage from "./field-message.vue";
import { inputAttrs } from "./input-attrs";

// @acme/ui의 Textarea(textarea.tsx)를 옮겼다. 값은 v-model(string)이다.
// - 라벨은 label prop이나 label slot으로 준다. 라벨이 없으면 aria-label이나 aria-labelledby를 꼭 준다.
// - maxLength가 있으면 글자수 카운터(예: 12/100)를 표시한다. 입력을 막지 않고(네이티브 maxlength를 쓰지 않는다),
//   넘으면 카운터가 빨갛게 바뀌고 aria-invalid가 된다. 오류 문구는 error로 넣는다.
//   카운터는 maxLength(prop)로 준다. HTML처럼 maxlength(소문자)로 주면 prop에 걸리지 않고 네이티브 maxlength가 되어
//   입력이 막히고 카운터가 나오지 않는다. 읽기 전용은 readonly(소문자)로 준다.
// - class와 style은 바깥 div에, 나머지 속성(placeholder, name, rows, 리스너)은 textarea에 붙는다.
// - 포커스는 focus()로만 연다(CLAUDE.md Vue 규칙).
// 값은 Figma PDS_v2 Text area 기준. 크기 변형은 없고 높이 144px(최소 96px)에서 세로로만 늘이고 줄일 수 있다.
defineOptions({ inheritAttrs: false });

const model = defineModel<string>({ default: "" });

const {
  label,
  maxLength,
  hint,
  error,
  success,
  id,
  disabled = false,
  readonly = false,
} = defineProps<{
  label?: string;
  /** 최대 글자 수. 있으면 글자수 카운터를 표시한다. */
  maxLength?: number;
  /** 입력 안내. 오류나 완료 메시지가 있으면 그것이 대신 표시된다. */
  hint?: string;
  /** 오류 메시지. 있으면 오류 상태(빨간 테두리)가 된다. 힌트보다 우선한다. */
  error?: string;
  /** 완료 메시지. 있으면 완료 상태(초록 메시지)가 된다. */
  success?: string;
  /** textarea의 id. 생략하면 만든다. */
  id?: string;
  disabled?: boolean;
  readonly?: boolean;
}>();

defineSlots<{ label?: () => unknown }>();

const generatedId = useId();
const inputId = computed(() => id ?? generatedId);
const messageId = computed(() => `${inputId.value}-message`);
const counterId = computed(() => `${inputId.value}-counter`);

const count = computed(() => model.value.length);
const hasCounter = computed(() => maxLength !== undefined);
const over = computed(() => maxLength !== undefined && count.value > maxLength);
const locked = computed(() => disabled || readonly);
const invalid = computed(() => Boolean(error) || over.value);
const message = computed(() => pickMessage(hint, error, success));

const boxNormal =
  "border-input-border bg-input-surface " +
  "focus:border-input-border-active " +
  "focus:shadow-[inset_0_0_0_1px_var(--color-input-border-active)]";

// 카운터 색: 비어 있으면 흐리게, 포커스 중이면 숫자를 보라색, 오류나 초과면 빨간색, 그 밖에는 회색.
// rest는 카운터 전체("/100" 포함), count는 숫자에만 덮어쓰는 색이다.
const colors = computed((): { count: string; rest: string } => {
  if (locked.value) return { count: "", rest: "text-text-subtler" };
  if (invalid.value) return { count: "text-text-danger", rest: "text-text-subtler" };
  if (count.value === 0) {
    return {
      count: "group-focus-within/field:text-text-primary",
      rest: "text-text-disabled group-focus-within/field:text-text-subtler",
    };
  }
  return { count: "group-focus-within/field:text-text-primary", rest: "text-text-subtler" };
});

function onInput(event: Event): void {
  model.value = (event.target as HTMLTextAreaElement).value;
  void nextTick(() => {
    syncValue(inputRef.value, model.value);
  });
}

const inputRef = ref<HTMLTextAreaElement>();
// 포커스는 focus()로만 연다. textarea 요소는 내보내지 않는다. CLAUDE.md Vue 규칙 참고.
defineExpose({ focus: (options?: FocusOptions) => inputRef.value?.focus(options) });
</script>

<template>
  <div
    :class="['group/field flex flex-col gap-2', $attrs.class]"
    :style="$attrs.style"
  >
    <label
      v-if="label || $slots.label"
      class="text-label-small text-text-subtle"
      :for="inputId"
    ><slot name="label">{{ label }}</slot></label>
    <!-- v-model 대신 :value + @input으로 연결한다. Vue v-model은 한글 조합 중에 값을 갱신하지 않아 카운터가 늦게 바뀐다(React는 조합 중에도 갱신). -->
    <textarea
      :id="inputId"
      ref="inputRef"
      v-bind="inputAttrs($attrs)"
      :value="model"
      :aria-describedby="joinIds($attrs['aria-describedby'], message && messageId, hasCounter && counterId)"
      :aria-invalid="invalid ? true : undefined"
      :disabled="disabled"
      :readonly="readonly"
      :class="[
        'block h-36 min-h-24 w-full rounded-medium border px-4 py-2 outline-none',
        'text-label-medium',
        fieldControlText,
        locked ? 'resize-none' : 'resize-y',
        invalid ? 'caret-icon-danger' : 'caret-icon-primary',
        fieldBox(locked, invalid, boxNormal),
      ]"
      @input="onInput"
    />
    <div
      v-if="message || hasCounter"
      class="flex items-start gap-4"
    >
      <FieldMessage
        v-if="message"
        :id="messageId"
        class="min-w-0 flex-1"
        :kind="message.kind"
        :text="message.text"
      />
      <span
        v-if="hasCounter"
        :id="counterId"
        class="ml-auto shrink-0 text-body-small"
      >
        <!-- 화면에는 12/100으로, 스크린리더에는 문장으로 읽힌다. -->
        <span
          aria-hidden="true"
          :class="['flex gap-0.5', colors.rest]"
        >
          <span :class="colors.count">{{ count }}</span>
          <span>/</span>
          <span>{{ maxLength }}</span>
        </span>
        <span class="sr-only">{{ `${maxLength}자 중 ${count}자 입력` }}{{ over ? `, ${count - (maxLength ?? 0)}자 초과` : "" }}</span>
      </span>
    </div>
    <!-- 초과 상태가 되는 순간에만 한 번 읽히도록 문구를 고정한다. -->
    <span
      aria-live="polite"
      class="sr-only"
    >{{ over ? `최대 ${maxLength}자를 넘었습니다` : "" }}</span>
  </div>
</template>
