<script setup lang="ts">
import { search as searchIcon } from "@acme/icons";
import type { IconSize } from "@acme/icons";
import { computed, nextTick, ref, useId, watch } from "vue";
import ClearButton from "./clear-button.vue";
import { fieldBoxWithin, fieldControlText, fieldSizes, joinIds, keepFocus, pickMessage, syncValue } from "./field";
import type { FieldSize } from "./field";
import FieldMessage from "./field-message.vue";
import HighlightMatch from "./highlight-match.vue";
import { Icon } from "./icon";
import { inputAttrs } from "./input-attrs";
import { listBase, listPlacement, listSizes, optionBase } from "./select-list";
import type { SearchBarAppearance, SearchBarSize } from "./search-bar";

// @acme/ui의 SearchBar(search-bar.tsx)를 옮겼다. 검색어는 v-model(string)이다.
// - 검색 버튼(돋보기), Enter, 제안 항목 선택에서 search 이벤트(@search)가 검색어와 함께 불린다.
//   화면을 바꾸지 않는 알림이라 함수 prop이 아니라 이벤트다(함수 prop은 리스너 유무로 렌더가 바뀌는 콜백에만 쓴다).
// - 라벨이 없으므로 aria-label이 필수다. 그래서 속성 상속에 맡기지 않고 prop으로 받아 input에 붙인다.
// - class와 style은 바깥 div(role="search")에, 나머지 속성(name, inputmode, 리스너)은 input에 붙는다.
//   id, aria-describedby, aria-invalid, disabled, readonly, combobox 속성은 v-bind 뒤에 둬 컴포넌트 값이 이긴다.
// - 읽기 전용은 readonly(소문자)로 준다. 제안 선택과 지우기 버튼은 v-model만 바꾸고 네이티브 input 이벤트는 내지 않는다
//   (React는 onChange가 불린다). 쓰는 쪽 @input, @focus, @blur, @keydown 리스너는 내부 처리보다 먼저 불린다.
// - 포커스는 focus()로만 연다(CLAUDE.md Vue 규칙).
// 값은 Figma PDS_v2 Search Bar 기준. large/medium/small은 TextField와 같은 박스이고 오른쪽 끝에 검색 아이콘(24/24/20/18)이
// 있다. xlarge는 높이 64, 하단 테두리만 있는 밑줄형이다. Figma 정의가 없어 정한 것은 React 쪽 주석과 같다
// (돋보기는 검색 버튼, Enter는 form 제출을 막음, 제안 목록은 Select 드롭다운 모양, 한글 조합 중 직전 제안 유지 등).
defineOptions({ inheritAttrs: false });

const model = defineModel<string>({ default: "" });

const {
  ariaLabel,
  size = "large",
  appearance = "line",
  suggestions,
  info,
  error,
  success,
  id,
  placeholder = "검색어를 입력해주세요.",
  disabled = false,
  readonly = false,
} = defineProps<{
  /** 스크린리더가 읽을 이름(예: "상품 검색"). 라벨이 없어 필수다. */
  ariaLabel: string;
  /** xlarge는 박스 없이 밑줄만 있는 형태로, 화면 상단(앱바 자리)에 쓴다. */
  size?: SearchBarSize;
  /** 박스 모양. 기본 `line`. Top app bar 안 검색창은 `fill`(medium). xlarge(밑줄형)에는 적용되지 않는다. */
  appearance?: SearchBarAppearance;
  /**
   * 입력 아래에 보여줄 검색 제안(최근 검색어, 자동완성 등). 거르고, 중복을 없애고, 개수를 줄이는 것(수십 개 이내)은
   * 쓰는 쪽이 한다. 비어 있으면 목록을 열지 않는다.
   */
  suggestions?: string[];
  /** 파란 안내 메시지. 오류나 완료 메시지가 있으면 그것이 대신 표시된다. */
  info?: string;
  /** 오류 메시지. 있으면 오류 상태(빨간 테두리)가 된다. */
  error?: string;
  /** 완료 메시지(초록). */
  success?: string;
  /** input의 id. 생략하면 만든다. */
  id?: string;
  placeholder?: string;
  disabled?: boolean;
  readonly?: boolean;
}>();

const emit = defineEmits<{ search: [query: string] }>();

const generatedId = useId();
const inputId = computed(() => id ?? generatedId);
const listId = computed(() => `${inputId.value}-list`);
const messageId = computed(() => `${inputId.value}-message`);
const optionId = (index: number): string => `${inputId.value}-option-${index}`;
const fieldSize = computed<FieldSize>(() => (size === "xlarge" ? "large" : size));
const locked = computed(() => disabled || readonly);
const underline = computed(() => size === "xlarge");

// 목록을 열어도 되는 상태. 포커스, 입력에서 열고 blur, Esc, 검색에서 닫는다.
const expanded = ref(false);
const active = ref(-1);
// suggestions를 넘기면 목록이 비어도 combobox로 둔다(입력 중 역할이 바뀌지 않게).
const combobox = computed(() => suggestions !== undefined);
// 한글처럼 글자를 조합하는 동안(ㅋ→카)에는 중간 글자로 거른 제안이 잠깐 비어 목록이 닫혔다 열린다.
// 조합 중에 제안이 비면 직전 제안을 그대로 보여주고, 조합이 끝나면 넘긴 제안을 따른다.
const composing = ref(false);
// 직전 제안은 화면을 다시 그리는 값이 아니라 반응형으로 두지 않는다(React의 useRef). options는 suggestions, composing으로 다시 계산된다.
let lastOptions: string[] = [];
watch(
  () => suggestions,
  (next) => {
    if (next && next.length > 0) lastOptions = next;
  },
  { immediate: true },
);
const options = computed(() => {
  const given = suggestions ?? [];
  return composing.value && given.length === 0 ? lastOptions : given;
});
const open = computed(() => expanded.value && !locked.value && options.value.length > 0);
const list = computed(() => listSizes[fieldSize.value]);

// suggestions가 있을 때만 combobox 속성을 붙인다. aria-expanded는 React처럼 "true"/"false" 글자로 남긴다.
const comboboxAttrs = computed(() =>
  combobox.value
    ? {
        role: "combobox",
        "aria-autocomplete": "list" as const,
        "aria-expanded": open.value ? ("true" as const) : ("false" as const),
        "aria-controls": open.value ? listId.value : undefined,
        "aria-activedescendant": open.value && active.value >= 0 ? optionId(active.value) : undefined,
      }
    : {},
);

const message = computed(() => pickMessage(info, error, success, "info"));

// 밑줄형(xlarge) 상태. 2px로 보이는 상태는 아래쪽 안쪽 그림자 1px을 더한다.
const underlineFocusWithin =
  "border-input-border bg-input-surface focus-within:border-input-border-active " +
  "focus-within:shadow-[inset_0_-1px_0_0_var(--color-input-border-active)]";
const underlineError =
  "border-input-border-error bg-input-surface shadow-[inset_0_-1px_0_0_var(--color-input-border-error)]";
const underlineLocked = "border-input-border-disabled bg-input-surface-disabled";

const boxState = computed(() => {
  if (!underline.value) return fieldBoxWithin(locked.value, Boolean(error), appearance === "fill");
  if (locked.value) return underlineLocked;
  return error ? underlineError : underlineFocusWithin;
});

// Figma icon/search. 24 원본을 줄여 쓴다(크기 20/18 그림은 24를 줄인 것과 같다). xlarge는 large와 같은 24.
const searchIconSizes: Record<FieldSize, IconSize> = { large: 24, medium: 20, small: 18 };

const inputRef = ref<HTMLInputElement>();

function setOpen(next: boolean): void {
  expanded.value = next;
  active.value = -1;
}

function search(query: string): void {
  setOpen(false);
  emit("search", query);
}

// 제안을 고르면 v-model을 바꾸고 검색한다.
function choose(query: string): void {
  model.value = query;
  search(query);
}

function handleInput(event: Event): void {
  model.value = (event.target as HTMLInputElement).value;
  setOpen(true);
  void nextTick(() => {
    syncValue(inputRef.value, model.value);
  });
}

function handleKeydown(event: KeyboardEvent): void {
  if (event.defaultPrevented || event.isComposing) return;
  if (open.value && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
    event.preventDefault();
    const next =
      event.key === "ArrowDown" ? Math.min(active.value + 1, options.value.length - 1) : Math.max(active.value - 1, -1);
    active.value = next;
    if (next >= 0) document.getElementById(optionId(next))?.scrollIntoView({ block: "nearest" });
  } else if (event.key === "Enter") {
    event.preventDefault();
    const picked = open.value && active.value >= 0 ? options.value[active.value] : undefined;
    if (picked !== undefined) choose(picked);
    else search((event.target as HTMLInputElement).value);
  } else if (event.key === "Escape" && open.value) {
    // Modal 안에서도 Modal이 함께 닫히지 않게 한다.
    event.preventDefault();
    setOpen(false);
  }
}

// 지우면 목록을 다시 연다(React는 지우기가 onChange를 불러 목록이 열린다).
function clear(): void {
  model.value = "";
  setOpen(true);
  inputRef.value?.focus();
}

function onOptionPointerMove(event: PointerEvent, index: number): void {
  if (event.pointerType === "mouse") active.value = index;
}

// 포커스는 focus()로만 연다. input 요소는 내보내지 않는다. CLAUDE.md Vue 규칙 참고.
defineExpose({ focus: (options?: FocusOptions) => inputRef.value?.focus(options) });
</script>

<template>
  <div :class="['flex flex-col', underline ? 'gap-3' : 'gap-2', $attrs.class]" role="search" :style="$attrs.style">
    <div class="relative">
      <!-- 열린 목록이 박스 아래로 2px 겹칠 때 박스 테두리가 위에 보이게 한다. -->
      <div
        :class="[
          'group/box flex items-center gap-2 px-4',
          underline ? 'border-b' : 'border',
          underline ? 'h-16' : fieldSizes[fieldSize].box,
          boxState,
          open ? 'relative z-20' : '',
        ]"
      >
        <!-- v-model 대신 :value + @input으로 연결한다. Vue v-model은 한글 조합 중에 값을 갱신하지 않는다(React는 갱신). -->
        <input
          :id="inputId"
          ref="inputRef"
          v-bind="{ ...inputAttrs($attrs), ...comboboxAttrs }"
          :aria-describedby="joinIds($attrs['aria-describedby'], message && messageId)"
          :aria-invalid="error ? true : undefined"
          :aria-label="ariaLabel"
          :class="[
            'min-w-0 flex-1 bg-transparent outline-none',
            fieldControlText,
            error ? 'caret-icon-danger' : 'caret-icon-primary',
            fieldSizes[fieldSize].text,
          ]"
          :disabled="disabled"
          enterkeyhint="search"
          :placeholder="placeholder"
          :readonly="readonly"
          type="text"
          :value="model"
          @blur="setOpen(false)"
          @compositionend="composing = false"
          @compositionstart="composing = true"
          @focus="setOpen(true)"
          @input="handleInput"
          @keydown="handleKeydown"
        />
        <ClearButton v-if="model !== '' && !locked" :size="fieldSize" @click="clear" />
        <button
          aria-label="검색"
          class="flex shrink-0 cursor-pointer items-center justify-center text-icon-gray disabled:cursor-not-allowed disabled:text-icon-disabled-on"
          :disabled="disabled"
          type="button"
          @click="search(inputRef?.value ?? '')"
        >
          <Icon :icon="searchIcon" :size="searchIconSizes[fieldSize]" />
        </button>
      </div>
      <!-- 목록을 눌러도 입력 포커스를 유지해 blur로 닫히지 않게 한다. 키보드는 입력(aria-activedescendant)이 처리한다. -->
      <ul
        v-if="open"
        :id="listId"
        aria-label="검색어 제안"
        :class="[listBase, listPlacement.below, list.list]"
        role="listbox"
        @mousedown="keepFocus"
      >
        <li
          v-for="(suggestion, index) in options"
          :id="optionId(index)"
          :key="suggestion"
          :aria-selected="index === active ? 'true' : 'false'"
          :class="[optionBase, list.option, 'text-text-basic', index === active ? 'bg-action-neutral-hover' : '']"
          role="option"
          @click="choose(suggestion)"
          @pointermove="onOptionPointerMove($event, index)"
        >
          <span class="min-w-0 flex-1 truncate">
            <HighlightMatch :query="model" :text="suggestion" />
          </span>
        </li>
      </ul>
    </div>
    <FieldMessage v-if="message" :id="messageId" :kind="message.kind" :text="message.text" />
  </div>
</template>
