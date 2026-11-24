<script setup lang="ts">
import { computed, nextTick, useAttrs, useId } from "vue";
import ClearButton from "./clear-button.vue";
import { fieldBox, fieldBoxFocusWithin, fieldControlText, fieldSizes, pickMessage, syncValue } from "./field";
import FieldMessage from "./field-message.vue";
import type { TextFieldMultiSize } from "./text-field-multi";

// @acme/ui의 TextFieldMulti(text-field-multi.tsx)를 옮겼다. 카드번호처럼 자릿수가 정해진 숫자를 칸으로 나눠 받는다.
// 값은 v-model(칸별 문자열 배열)이다. 숫자만 받고(모바일 숫자 키패드), 칸이 차면 다음 칸으로 넘어간다.
// 빈 칸에서 Backspace, 칸 끝에서 화살표로 앞뒤 칸을 오간다. 붙여넣기나 꽉 찬 칸에 이어 쓰면 넘친 숫자가 다음 칸으로 밀려 들어간다.
// - 라벨은 label prop으로 준다. 라벨이 없으면 aria-label이나 aria-labelledby를 꼭 준다(칸마다 "이름 + n번째 칸"으로 읽는다).
// - React처럼 나머지 속성은 칸 input에 펼치지 않는다. class와 style만 바깥 div에 붙는다.
// - 포커스는 focus()로만 연다. 첫 칸으로 간다(React ref가 첫 칸을 가리키는 것과 같다).
// 값은 Figma PDS_v2 Text_field__multi(11071:31173) 기준. Figma 정의가 없어 정한 것은 React 쪽 주석과 같다.
defineOptions({ inheritAttrs: false });

const model = defineModel<string[]>({ default: () => [] });

const {
  size = "large",
  segments,
  separator = "-",
  maskedSegments,
  placeholder,
  hint,
  error,
  success,
  disabled = false,
  readonly = false,
  id,
  label,
} = defineProps<{
  size?: TextFieldMultiSize;
  /** 칸마다 자릿수. 카드번호는 [4, 4, 4, 4], 유효기간은 [2, 2]. */
  segments: number[];
  /** 칸 사이 글자. 기본 "-". 유효기간은 "/". */
  separator?: string;
  /** 가릴 칸의 순서(0부터). 그 칸은 비밀번호 입력처럼 점으로 보인다. */
  maskedSegments?: number[];
  /** 칸별 안내 문구. 생략하면 자릿수만큼 "0"(예: "0000"). */
  placeholder?: string[];
  /** 입력 안내. 오류나 완료 메시지가 있으면 그것이 대신 표시된다. */
  hint?: string;
  /** 오류 메시지. 있으면 오류 상태(빨간 테두리)가 된다. 힌트보다 우선한다. */
  error?: string;
  /** 완료 메시지. 있으면 완료 상태(초록 메시지)가 된다. */
  success?: string;
  disabled?: boolean;
  readonly?: boolean;
  /** 첫 칸 input의 id. 라벨이 이 칸을 가리킨다. */
  id?: string;
  label?: string;
}>();

const attrs = useAttrs();
const generatedId = useId();
const inputId = computed(() => id ?? generatedId);
const labelId = computed(() => `${inputId.value}-label`);
const messageId = computed(() => `${inputId.value}-message`);
const locked = computed(() => disabled || readonly);
const style = computed(() => fieldSizes[size]);
const message = computed(() => pickMessage(hint, error, success));

const inputs: (HTMLInputElement | undefined)[] = [];
const setInput = (index: number, element: unknown): void => {
  inputs[index] = element instanceof HTMLInputElement ? element : undefined;
};

// 받은 값이 칸 수보다 짧아도 칸 수만큼 다룬다.
const values = computed(() => segments.map((_, i) => model.value[i] ?? ""));
const hasValue = computed(() => values.value.some(Boolean));

const focusAt = (index: number, caret: number): void => {
  const input = inputs[index];
  if (!input) return;
  input.focus();
  input.setSelectionRange(caret, caret);
};

function change(index: number, input: HTMLInputElement): void {
  // 바뀐 칸부터 끝까지를 이어진 숫자로 보고 다시 나눈다. 넘친 숫자는 다음 칸 앞으로 밀려 들어간다.
  const digits = input.value.replace(/\D/gu, "");
  const next = [...values.value];
  let carry = digits;
  for (let i = index; i < segments.length && (i === index || carry); i += 1) {
    const combined = i === index ? carry : carry + (values.value[i] ?? "");
    next[i] = combined.slice(0, segments[i]);
    carry = combined.slice(segments[i]);
  }
  model.value = next;
  // 값이 그대로면(숫자가 아닌 글자를 걸러 냄) Vue가 다시 칠하지 않으므로 이 칸 화면 값을 바로 맞춘다.
  // 부모가 갱신을 거부한 경우도 React처럼 다음 tick에 v-model 값으로 되돌린다(TextField와 같은 syncValue).
  input.value = next[index];
  void nextTick(() => {
    syncValue(input, values.value[index]);
  });

  // 커서는 입력한 숫자 바로 뒤. 칸 경계에 닿으면 다음 칸 처음으로 옮긴다.
  let position = digits.length;
  let target = index;
  while (target < segments.length - 1 && position >= segments[target]) {
    position -= segments[target];
    target += 1;
  }
  if (target === index) return;
  const caret = Math.min(position, segments[target]);
  // 포커스는 바로 옮기고, 커서는 값이 화면에 반영된 뒤 다시 놓는다. 그 사이 포커스가 다른 곳으로 갔으면 빼앗지 않는다.
  focusAt(target, caret);
  void nextTick(() => {
    const element = inputs[target];
    if (element && document.activeElement === element) element.setSelectionRange(caret, caret);
  });
}

function keyDown(index: number, event: KeyboardEvent): void {
  const input = event.currentTarget as HTMLInputElement;
  const atStart = input.selectionStart === 0 && input.selectionEnd === 0;
  const atEnd = input.selectionStart === input.value.length;
  if (index > 0 && atStart && (event.key === "Backspace" || event.key === "ArrowLeft")) {
    event.preventDefault();
    focusAt(index - 1, values.value[index - 1]?.length ?? 0);
  } else if (index < segments.length - 1 && atEnd && event.key === "ArrowRight") {
    event.preventDefault();
    focusAt(index + 1, 0);
  }
}

function clear(): void {
  model.value = segments.map(() => "");
  focusAt(0, 0);
}

// useAttrs()는 반응형이 아니라 computed로 감싸지 않고 렌더 때 함수로 읽는다.
const ariaLabel = (): string | undefined =>
  typeof attrs["aria-label"] === "string" ? attrs["aria-label"] : undefined;
const nameRef = (): string | undefined => {
  if (label) return labelId.value;
  return typeof attrs["aria-labelledby"] === "string" ? attrs["aria-labelledby"] : undefined;
};
// 칸마다 "필드 이름 + n번째 칸"으로 읽는다.
const partText = (index: number): string => `${segments.length}칸 중 ${index + 1}번째`;
const partName = (index: number): Record<string, string> => {
  const name = ariaLabel();
  if (name) return { "aria-label": `${name} ${partText(index)}` };
  return {
    "aria-labelledby": [nameRef(), `${inputId.value}-part-${index}`].filter(Boolean).join(" "),
  };
};

const separatorColor = computed(() => (disabled ? "text-text-disabled-on" : "text-text-subtle"));
const boxBase = "group/box flex items-center gap-2 border px-4";

// 포커스는 focus()로만 연다. 첫 칸으로 간다. CLAUDE.md Vue 규칙 참고.
defineExpose({ focus: (options?: FocusOptions) => inputs[0]?.focus(options) });
</script>

<template>
  <div
    :class="['flex flex-col gap-2', $attrs.class]"
    :style="$attrs.style"
  >
    <label
      v-if="label"
      :id="labelId"
      class="text-label-small text-text-subtle"
      :for="inputId"
    >{{ label }}</label>
    <div
      :aria-label="label ? undefined : ariaLabel()"
      :aria-labelledby="nameRef()"
      :class="[boxBase, style.box, fieldBox(locked, Boolean(error), fieldBoxFocusWithin)]"
      role="group"
    >
      <span
        v-for="(length, index) in segments"
        :key="index"
        class="contents"
      >
        <span
          v-if="index > 0"
          aria-hidden="true"
          :class="['shrink-0', separatorColor, style.text]"
        >{{ separator }}</span>
        <span
          v-if="!ariaLabel()"
          :id="`${inputId}-part-${index}`"
          class="sr-only"
        >{{ partText(index) }}</span>
        <input
          :id="index === 0 ? inputId : `${inputId}-${index}`"
          :ref="(element) => setInput(index, element)"
          :aria-describedby="message ? messageId : undefined"
          :aria-invalid="error ? true : undefined"
          autocomplete="off"
          :class="[
            'field-sizing-content min-w-0 bg-transparent outline-none',
            fieldControlText,
            error ? 'caret-icon-danger' : 'caret-icon-primary',
            style.text,
          ]"
          :disabled="disabled"
          inputmode="numeric"
          :placeholder="placeholder?.[index] ?? '0'.repeat(length)"
          :readonly="readonly"
          :size="length"
          :type="maskedSegments?.some((masked) => masked === index) ? 'password' : 'text'"
          :value="values[index]"
          v-bind="partName(index)"
          @input="change(index, $event.target as HTMLInputElement)"
          @keydown="keyDown(index, $event)"
        >
      </span>
      <ClearButton
        v-if="hasValue && !locked"
        class="ml-auto"
        :size="size"
        @click="clear"
      />
    </div>
    <FieldMessage
      v-if="message"
      :id="messageId"
      :kind="message.kind"
      :text="message.text"
    />
  </div>
</template>
