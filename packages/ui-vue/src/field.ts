// 입력 필드 공용 조각이다(exports에 넣지 않는다). @acme/ui의 field-message.tsx(클래스, 메시지 고르기)와
// field-input.tsx(크기)에서 프레임워크와 무관한 부분을 옮겼다. TextField, Textarea, TextFieldMulti가 쓰고
// 이후 SearchBar, Select, TextFieldSelect, DatePicker도 쓴다.

export type FieldSize = "large" | "medium" | "small";

// 박스 크기와 글자 크기. 값은 Figma PDS_v2 Text field 기준이고 Select 트리거도 같은 값을 쓴다. 박스 상태 색은 fieldBox.
export const fieldSizes: Record<FieldSize, { box: string; text: string; clearIcon: string }> = {
  large: { box: "h-14 rounded-xlarge", text: "text-label-large", clearIcon: "size-5" },
  medium: { box: "h-12 rounded-large", text: "text-label-medium", clearIcon: "size-4.5" },
  small: { box: "h-10 rounded-medium", text: "text-label-small", clearIcon: "size-4" },
};

/** mousedown 기본 동작을 막아 지금 포커스(입력)를 유지한다. 누른 요소 때문에 blur가 생기지 않게 할 때 쓴다. */
export const keepFocus = (event: MouseEvent): void => {
  event.preventDefault();
};

// 오류, 잠금(disabled/read only) 박스. 포커스 상태는 선택자가 달라(focus-within, focus) 각 컴포넌트에 둔다.
// 테두리는 항상 1px이고, 2px로 보이는 상태는 안쪽 그림자 1px을 더해 입력 위치가 움직이지 않게 한다.
const fieldBoxError =
  "border-input-border-error bg-input-surface shadow-[inset_0_0_0_1px_var(--color-input-border-error)]";
const fieldBoxLocked = "border-input-border-disabled bg-input-surface-disabled";

/** 박스 안 요소에 포커스가 있으면 보라색 2px로 보이는 기본 박스. */
export const fieldBoxFocusWithin =
  "border-input-border bg-input-surface " +
  "focus-within:border-input-border-active " +
  "focus-within:shadow-[inset_0_0_0_1px_var(--color-input-border-active)]";

// 채운 박스(Figma Text_field__full Type=fill). 평소는 회색 배경에 테두리가 없고, 포커스는 기본 박스와 같다.
// 테두리는 투명 1px로 남겨 상태가 바뀌어도 입력 위치가 움직이지 않게 한다.
const fieldBoxFill =
  "border-transparent bg-input-surface-gray " +
  "focus-within:border-input-border-active focus-within:bg-input-surface " +
  "focus-within:shadow-[inset_0_0_0_1px_var(--color-input-border-active)]";
// 채운 박스의 잠금 상태. 테두리 없이 비활성 배경만 둔다.
const fieldBoxFillLocked = "border-transparent bg-input-surface-disabled";

/** 박스 상태 클래스. 잠금, 오류, 기본(포커스 포함, 컴포넌트가 넘김) 순으로 우선한다. */
export function fieldBox(locked: boolean, invalid: boolean, normal: string): string {
  if (locked) return fieldBoxLocked;
  if (invalid) return fieldBoxError;
  return normal;
}

/** focus-within 박스(line) 또는 채운 박스(fill)의 상태 클래스. fill 잠금은 fill용 잠금 모양이다. */
export function fieldBoxWithin(locked: boolean, invalid: boolean, fill: boolean): string {
  if (fill && locked) return fieldBoxFillLocked;
  return fieldBox(locked, invalid, fill ? fieldBoxFill : fieldBoxFocusWithin);
}

// 입력 글자 색. 오류여도 글자 색은 그대로이고 테두리와 메시지로만 표시한다.
export const fieldControlText =
  "text-text-basic placeholder:text-text-disabled " +
  "disabled:text-text-disabled-on disabled:placeholder:text-text-disabled-on " +
  "read-only:text-text-subtle";

export type MessageKind = "hint" | "info" | "error" | "success";

/** 오류, 완료, 안내 순으로 우선한다. 안내 종류는 기본 회색 hint, 파란 안내면 info. 표시할 메시지가 없으면 undefined. */
export function pickMessage(
  hint?: string,
  error?: string,
  success?: string,
  hintKind: "hint" | "info" = "hint",
): { kind: MessageKind; text: string } | undefined {
  if (error) return { kind: "error", text: error };
  if (success) return { kind: "success", text: success };
  if (hint) return { kind: hintKind, text: hint };
  return undefined;
}

/**
 * 입력 뒤 화면 값을 v-model 값에 맞춘다. 부모가 값을 가공(예: 숫자만 남기기)했는데 결과가 이전과 같으면
 * Vue는 다시 칠하지 않아 입력한 글자가 화면에 남는다. React 제어 컴포넌트처럼 값에 맞춘다. 다음 tick에 부른다.
 */
export function syncValue(element: HTMLInputElement | HTMLTextAreaElement | undefined, value: string): void {
  if (element && element.value !== value) element.value = value;
}

/** aria-describedby용 id들을 공백으로 잇는다. 쓰는 쪽이 넘긴 값과 내부 메시지 id를 함께 읽게 한다(덮어쓰지 않는다). */
export function joinIds(...ids: unknown[]): string | undefined {
  return ids.filter((id): id is string => typeof id === "string" && id !== "").join(" ") || undefined;
}
