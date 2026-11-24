<script setup lang="ts">
import { certified } from "@acme/icons";
import { computed, h, nextTick, ref, useId, useSlots } from "vue";
import type { FunctionalComponent } from "vue";
import ClearButton from "./clear-button.vue";
import { defaultEmailDomains, useEmailAutocomplete } from "./email-autocomplete";
import { fieldBoxWithin, fieldControlText, fieldSizes, joinIds, keepFocus, pickMessage, syncValue } from "./field";
import FieldMessage from "./field-message.vue";
import HighlightMatch from "./highlight-match.vue";
import { Icon } from "./icon";
import { inputAttrs } from "./input-attrs";
import { listBase, listPlacement, listSizes, optionBase, useListPlacement } from "./select-list";
import type { TextFieldAlign, TextFieldAppearance, TextFieldLayout, TextFieldSize } from "./text-field";

// @acme/ui의 TextField(text-field.tsx)를 옮겼다. 값은 v-model(string)이다.
// - 라벨은 label prop이나 label slot으로 준다. 라벨이 없으면 aria-label이나 aria-labelledby를 꼭 준다.
// - 박스 오른쪽 끝 요소(full 레이아웃의 Button, 비밀번호 보기 버튼, 확인 중 Spinner)는 action slot이다.
// - class와 style은 바깥 div에, 나머지 속성(placeholder, type, inputmode, name, maxlength, 리스너)은 input에 붙는다.
//   id, aria-describedby, aria-invalid, disabled, readonly, 자동완성 속성은 v-bind 뒤에 둬 컴포넌트 값이 이긴다.
//   aria-describedby는 쓰는 쪽 값과 메시지 id를 함께 잇는다. autocomplete만 앞에 둬 React처럼 쓰는 쪽 값이 이긴다.
// - 읽기 전용은 readonly(소문자)로 준다. React처럼 readOnly로 주면 prop에 걸리지 않고 input 속성으로만 붙어 잠금 모양이 되지 않는다.
// - 값은 v-model로만 알린다. 자동완성 선택과 지우기 버튼은 v-model만 바꾸고 네이티브 input 이벤트는 내지 않는다
//   (React는 onChange가 불린다). 쓰는 쪽 @input, @focus, @blur 리스너는 내부 처리보다 먼저 불린다.
// - 포커스는 focus()로만 연다(CLAUDE.md Vue 규칙).
// 값은 Figma PDS_v2 Text field(11359:89991) 기준.
// - row: 박스 안 왼쪽 라벨 열(최소 64px, 크기와 관계없이 15px subtle), 값, 지우기, 단위, 자물쇠 순.
// - full: 높이 80, 박스 안 위 라벨 15px, 아래 값 18px. 라벨은 비었을 때 basic, 값이 있거나 포커스면 subtler, 잠금이면 subtle.
// Figma 정의가 없거나 어긋나 정한 것은 React 쪽 주석과 같다(오류 글자 색 basic, full 메시지 항상 표시, full 지우기 20px 등).
defineOptions({ inheritAttrs: false });

const model = defineModel<string>({ default: "" });

const {
  size = "large",
  layout = "stacked",
  appearance = "line",
  align = "left",
  label,
  unit,
  secureIcon = false,
  emailDomains,
  hint,
  error,
  success,
  id,
  disabled = false,
  readonly = false,
} = defineProps<{
  /** full 레이아웃은 크기가 하나(높이 80)라 무시한다. */
  size?: TextFieldSize;
  /** 라벨 위치. 기본은 stacked(Figma text_field). row는 Text_field__row, full은 Text_field__full. */
  layout?: TextFieldLayout;
  /** full 레이아웃의 박스 모양. fill은 평소 회색 배경에 테두리가 없고, 포커스·오류일 때는 line과 같다. */
  appearance?: TextFieldAppearance;
  /** right는 숫자, 금액처럼 오른쪽 정렬이 자연스러운 입력에 쓴다. */
  align?: TextFieldAlign;
  label?: string;
  /** 입력값 뒤에 붙는 단위(예: 원). */
  unit?: string;
  /** 오른쪽 끝의 자물쇠 아이콘(Figma icon/certified). 보안 정보임을 보여주는 장식이고 동작은 없다. */
  secureIcon?: boolean;
  /**
   * 이메일 도메인 자동완성. @를 입력하면 아래에 도메인을 최대 5개 보여주고, @ 뒤 글자로 시작하는 도메인만 남긴다.
   * true면 한국에서 많이 쓰는 도메인 목록, 배열이면 그 목록(앞에 있을수록 먼저)을 쓴다.
   */
  emailDomains?: boolean | string[];
  /** 입력 안내. 오류나 완료 메시지가 있으면 그것이 대신 표시된다. */
  hint?: string;
  /** 오류 메시지. 있으면 오류 상태(빨간 테두리)가 된다. 힌트보다 우선한다. */
  error?: string;
  /** 완료 메시지. 있으면 완료 상태(초록 메시지)가 된다. */
  success?: string;
  /** input의 id. 생략하면 만든다. */
  id?: string;
  disabled?: boolean;
  readonly?: boolean;
}>();

const slots = useSlots();
defineSlots<{ label?: () => unknown; action?: () => unknown }>();

const generatedId = useId();
const inputId = computed(() => id ?? generatedId);
const messageId = computed(() => `${inputId.value}-message`);
const isFull = computed(() => layout === "full");
const fieldSize = computed(() => (isFull.value ? "large" : size));
const style = computed(() => fieldSizes[fieldSize.value]);
const locked = computed(() => disabled || readonly);
// slots는 반응형이 아니라 computed로 감싸지 않고 렌더 때 부른다(label slot이 나중에 생기거나 없어져도 반영된다).
const hasLabel = (): boolean => Boolean(label) || Boolean(slots.label);
const hasValue = computed(() => model.value !== "");
const message = computed(() => pickMessage(hint, error, success));

const {
  enabled: autoEnabled,
  open: listOpen,
  options: domainOptions,
  active,
  listId,
  optionId,
  prefix,
  setActive,
  choose,
  onInput,
  onFocus,
  onBlur,
  onKeydown,
} = useEmailAutocomplete({
  domains: () => (emailDomains === true ? defaultEmailDomains : emailDomains || undefined),
  inputId: () => inputId.value,
  locked: () => locked.value,
  model,
});
const listRef = ref<HTMLUListElement>();
const placement = useListPlacement(
  listOpen,
  listRef,
  computed(() => domainOptions.value.length),
);

// 자동완성이 켜져 있을 때만 combobox로 둔다. aria-expanded는 React처럼 "true"/"false" 글자로 남긴다(Vue는 false면 속성을 지운다).
const comboboxAttrs = computed(() =>
  autoEnabled.value
    ? {
        role: "combobox",
        "aria-autocomplete": "list" as const,
        "aria-expanded": listOpen.value ? ("true" as const) : ("false" as const),
        "aria-controls": listOpen.value ? listId.value : undefined,
        "aria-activedescendant": listOpen.value && active.value >= 0 ? optionId(active.value) : undefined,
      }
    : {},
);

const boxBase = "group/box flex items-center gap-2 border px-4";
const boxState = computed(() => fieldBoxWithin(locked.value, Boolean(error), isFull.value && appearance === "fill"));
const boxSize = computed(() => (isFull.value ? "h-20 rounded-xlarge" : style.value.box));

// full 레이아웃의 박스 안 라벨 색.
const fullLabelColor = computed(() => {
  if (locked.value) return "text-text-subtle";
  return hasValue.value ? "text-text-subtler" : "text-text-basic group-focus-within/box:text-text-subtler";
});

// full 레이아웃은 박스 안 라벨과 입력을 세로로 묶고, 그 밖에는 감싸지 않고 자식을 그대로 그린다(React와 같은 DOM).
const MaybeStack: FunctionalComponent<{ stack: boolean }> = (props, { slots }) =>
  props.stack ? h("div", { class: "flex min-w-0 flex-1 flex-col gap-0.5" }, slots.default?.()) : slots.default?.();

const inputRef = ref<HTMLInputElement>();

function handleInput(event: Event): void {
  model.value = (event.target as HTMLInputElement).value;
  onInput();
  void nextTick(() => {
    syncValue(inputRef.value, model.value);
  });
}

function clear(): void {
  model.value = "";
  inputRef.value?.focus();
}

function onOptionPointerMove(event: PointerEvent, index: number): void {
  if (event.pointerType === "mouse") setActive(index);
}

// 포커스는 focus()로만 연다. input 요소는 내보내지 않는다. CLAUDE.md Vue 규칙 참고.
defineExpose({ focus: (options?: FocusOptions) => inputRef.value?.focus(options) });
</script>

<template>
  <div
    :class="['flex flex-col gap-2', $attrs.class]"
    :style="$attrs.style"
  >
    <label
      v-if="layout === 'stacked' && hasLabel()"
      class="text-label-small text-text-subtle"
      :for="inputId"
    ><slot name="label">{{ label }}</slot></label>
    <!-- 자동완성 목록이 박스 아래(또는 위)에 붙도록 감싼다. -->
    <div class="relative">
      <!-- 열린 목록이 박스와 2px 겹칠 때 박스 테두리가 위에 보이게 한다. -->
      <div :class="[boxBase, boxSize, boxState, listOpen ? 'relative z-20' : '']">
        <label
          v-if="layout === 'row' && hasLabel()"
          class="text-label-small min-w-16 shrink-0 text-text-subtle"
          :for="inputId"
        ><slot name="label">{{ label }}</slot></label>
        <MaybeStack :stack="isFull && hasLabel()">
          <label
            v-if="isFull && hasLabel()"
            :class="['text-label-small', fullLabelColor]"
            :for="inputId"
          ><slot name="label">{{ label }}</slot></label>
          <!-- v-model 대신 :value + @input으로 연결한다. Vue v-model은 한글 조합 중에 값을 갱신하지 않는다(React는 갱신). -->
          <input
            :id="inputId"
            ref="inputRef"
            :autocomplete="emailDomains ? 'off' : undefined"
            v-bind="{ ...inputAttrs($attrs), ...comboboxAttrs }"
            :value="model"
            :aria-describedby="joinIds($attrs['aria-describedby'], message && messageId)"
            :aria-invalid="error ? true : undefined"
            :disabled="disabled"
            :readonly="readonly"
            :class="[
              'min-w-0 flex-1 bg-transparent outline-none',
              fieldControlText,
              error ? 'caret-icon-danger' : 'caret-icon-primary',
              align === 'right' ? 'text-right' : '',
              style.text,
            ]"
            @input="handleInput"
            @focus="onFocus"
            @blur="onBlur"
            @keydown="onKeydown"
          >
        </MaybeStack>
        <ClearButton
          v-if="hasValue && !locked"
          :size="fieldSize"
          @click="clear"
        />
        <span
          v-if="unit"
          :class="['shrink-0 whitespace-nowrap text-text-subtle', style.text]"
        >{{ unit }}</span>
        <Icon
          v-if="secureIcon"
          :class="['shrink-0 text-icon-gray', style.clearIcon]"
          :icon="certified"
        />
        <slot name="action" />
      </div>
      <!-- 목록을 눌러도 입력 포커스를 유지해 blur로 닫히지 않게 한다. 키보드는 입력(aria-activedescendant)이 처리한다. -->
      <ul
        v-if="listOpen"
        :id="listId"
        ref="listRef"
        aria-label="이메일 도메인"
        :class="[listBase, listPlacement[placement], listSizes[fieldSize].list]"
        role="listbox"
        @mousedown="keepFocus"
      >
        <li
          v-for="(domain, index) in domainOptions"
          :id="optionId(index)"
          :key="domain"
          :aria-selected="index === active ? 'true' : 'false'"
          :class="[optionBase, listSizes[fieldSize].option, 'text-text-basic', index === active ? 'bg-action-neutral-hover' : '']"
          role="option"
          @click="choose(domain)"
          @pointermove="onOptionPointerMove($event, index)"
        >
          <!-- 아이디와 함께 보여 무엇이 채워질지 알 수 있게 하고, 이미 입력한 부분은 primary 색으로 구분한다. -->
          <span class="min-w-0 flex-1 truncate">
            <HighlightMatch
              :query="model"
              :text="prefix + domain"
            />
          </span>
        </li>
      </ul>
    </div>
    <FieldMessage
      v-if="message"
      :id="messageId"
      :kind="message.kind"
      :text="message.text"
    />
  </div>
</template>
