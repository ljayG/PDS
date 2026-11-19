"use client";

import { forwardRef, useId, useRef } from "react";
import { fieldSizes } from "./field-input";
import {
  FieldMessage,
  fieldBox,
  fieldBoxFocusWithin,
  keepFocus,
  pickMessage,
} from "./field-message";
import {
  ChevronIcon,
  triggerTextStyle,
  useSelectPopup,
  type SelectMobileType,
  type SelectOption,
  type SelectSize,
} from "./select-popup";

export type { SelectOption, SelectSize } from "./select-popup";

interface SelectBaseProps {
  /** 여백, 정렬 같은 레이아웃용이다. 크기와 색은 props로 바꾼다. 클래스 충돌은 정리하지 않아 같은 속성은 덮어쓸 수 없다. */
  className?: string;
  options: SelectOption[];
  /** 선택된 값(제어 컴포넌트). 생략하면 `defaultValue`로 시작해 내부에서 관리한다. */
  value?: string;
  defaultValue?: string;
  /** 선택한 값을 받는다(이벤트가 아니라 값). 같은 값을 다시 고르면 호출하지 않는다. */
  onChange?: (value: string) => void;
  /** 선택 전 표시 문구. */
  placeholder?: string;
  size?: SelectSize;
  /** 입력 안내. 오류나 완료 메시지가 있으면 그것이 대신 표시된다. */
  hint?: string;
  /** 오류 메시지. 있으면 오류 상태(빨간 테두리)가 된다. 힌트보다 우선한다. */
  error?: string;
  /** 완료 메시지. 있으면 완료 상태(초록 메시지)가 된다. */
  success?: string;
  disabled?: boolean;
  readOnly?: boolean;
  id?: string;
  /**
   * 모바일(md 미만)에서 목록을 여는 방식. 기본은 바텀시트(제목은 `label`), `dropdown`이면 PC처럼 트리거 아래에 연다.
   * PC(md 이상)는 항상 드롭다운이다.
   */
  mobileType?: SelectMobileType;
  /** 드롭다운 목록에 더할 클래스. 트리거가 좁아 항목 글자가 잘릴 때 최소 폭(예: `min-w-28`)을 준다. */
  listClassName?: string;
}

/**
 * 라벨(`label`)과 함께 쓰거나, 라벨 없이 쓸 수 있다.
 * 라벨이 없으면 스크린리더가 읽을 이름이 필요하므로 `aria-label` 또는 `aria-labelledby`가 필수다.
 *
 * 드롭다운 목록은 top layer(Popover API)에 트리거 박스 기준으로 열려 overflow가 막힌 부모(Modal 패널 등) 안에서도
 * 잘리지 않는다. 열린 동안 바깥이 스크롤되거나 창 크기가 바뀌면 닫힌다. Popover API가 없는 브라우저에서는
 * 트리거 아래에 absolute로 붙어 overflow가 막힌 부모 안에서 잘리거나 부모에 스크롤이 생길 수 있다.
 */
export type SelectProps = SelectBaseProps &
  (
    | { label: React.ReactNode }
    | ({ label?: undefined } & (
        | { "aria-label": string }
        | { "aria-labelledby": string }
      ))
  );

// 값은 Figma PDS_v2 Select_box 기준. 트리거는 TextField와 같은 크기(fieldSizes), 색, 상태 규칙을 쓴다.
// 목록, 항목, 트리거 글자색 규칙은 select-popup.tsx에 있다.

export const Select = forwardRef<HTMLButtonElement, SelectProps>(function Select(
  {
    className,
    options,
    value,
    defaultValue,
    onChange,
    placeholder = "선택해주세요.",
    size = "large",
    label,
    hint,
    error,
    success,
    disabled,
    readOnly,
    id,
    mobileType = "bottomSheet",
    listClassName,
    ...aria
  },
  ref,
): React.JSX.Element {
  const style = fieldSizes[size];
  const generatedId = useId();
  const buttonId = id ?? generatedId;
  const labelId = `${buttonId}-label`;
  const messageId = `${buttonId}-message`;

  const locked = Boolean(disabled || readOnly);
  const anchorRef = useRef<HTMLDivElement>(null);

  const message = pickMessage(hint, error, success);
  const ariaLabelledBy = "aria-labelledby" in aria ? aria["aria-labelledby"] : undefined;
  const nameProps = {
    "aria-label": "aria-label" in aria ? aria["aria-label"] : undefined,
    "aria-labelledby": label ? labelId : ariaLabelledBy,
  };

  const popup = useSelectPopup({
    baseId: buttonId,
    options,
    value,
    defaultValue,
    onChange,
    locked,
    mobileType,
    size,
    listName: nameProps,
    sheetTitle: label ?? nameProps["aria-label"] ?? placeholder,
    anchorRef,
    listClassName,
  });

  const textStyle = triggerTextStyle(disabled, readOnly, Boolean(popup.selectedOption));

  return (
    <div
      className={["flex flex-col gap-2", className].filter(Boolean).join(" ")}
      ref={popup.wrapperRef}
    >
      {label ? (
        // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- 포커스 유지용 mousedown이고 클릭 동작은 그대로다
        <label
          className="text-label-small text-text-subtle"
          htmlFor={buttonId}
          id={labelId}
          // 열린 상태에서 라벨을 눌러도 blur로 닫혔다가 다시 열리지 않게 한다.
          onMouseDown={keepFocus}
        >
          {label}
        </label>
      ) : null}
      <div className="relative" ref={anchorRef}>
        <div
          className={[
            "flex overflow-hidden border",
            style.box,
            fieldBox(locked, Boolean(error), fieldBoxFocusWithin),
            // Popover API 미지원 폴백(absolute)에서 목록이 트리거 아래로 2px 겹칠 때 트리거 테두리가 위에 보이게 한다.
            // Popover 경로는 목록이 top layer에 겹침 없이 열려 이 값이 쓰이지 않는다.
            popup.dropdownOpen ? "relative z-20" : "",
          ].join(" ")}
        >
          <button
            aria-controls={popup.controls}
            aria-describedby={message ? messageId : undefined}
            aria-expanded={popup.expanded}
            aria-invalid={error ? true : undefined}
            aria-readonly={readOnly || undefined}
            className={[
              "flex min-w-0 flex-1 items-center gap-2 px-4 text-left outline-none",
              textStyle.cursor,
              style.text,
            ].join(" ")}
            disabled={disabled}
            id={buttonId}
            ref={ref}
            role="combobox"
            type="button"
            {...popup.triggerProps}
            {...nameProps}
          >
            <span className={`min-w-0 flex-1 truncate ${textStyle.text}`}>
              {popup.selectedOption ? popup.selectedOption.label : placeholder}
            </span>
            <ChevronIcon locked={locked} size={size} />
          </button>
        </div>
        {popup.dropdown}
      </div>
      {message ? (
        <FieldMessage id={messageId} kind={message.kind} text={message.text} />
      ) : null}
      {popup.sheet}
    </div>
  );
});

Select.displayName = "Select";
