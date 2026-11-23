"use client";

import { forwardRef, useId, useRef } from "react";
import { FieldInput, fieldSizes, type FieldSize } from "./field-input";
import {
  FieldMessage,
  fieldBox,
  fieldBoxFocusWithin,
  pickMessage,
  joinIds,
} from "./field-message";
import {
  ChevronIcon,
  triggerTextStyle,
  useSelectPopup,
  type SelectMobileType,
  type SelectOption,
} from "./select-popup";

export type TextFieldSelectSize = FieldSize;
/** `start`는 셀렉트가 입력 앞(예: 국가번호 + 전화번호), `end`는 입력 뒤(예: 아이디 \@ 도메인). */
export type TextFieldSelectPosition = "start" | "end";

interface TextFieldSelectBaseProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size"> {
  /** 여백, 정렬 같은 레이아웃용이다. 크기와 색은 props로 바꾼다. 클래스 충돌은 정리하지 않아 같은 속성은 덮어쓸 수 없다. */
  className?: string;
  size?: TextFieldSelectSize;
  selectPosition?: TextFieldSelectPosition;
  /** 입력과 셀렉트 사이에 두는 글자(예: 이메일의 \@). */
  separator?: string;
  /** 입력 안내. 오류나 완료 메시지가 있으면 그것이 대신 표시된다. */
  hint?: string;
  /** 오류 메시지. 있으면 오류 상태(빨간 테두리)가 된다. 힌트보다 우선한다. */
  error?: string;
  /** 완료 메시지. 있으면 완료 상태(초록 메시지)가 된다. */
  success?: string;

  options: SelectOption[];
  /** 셀렉트의 접근 가능한 이름이자 모바일 바텀시트 제목(예: 국가번호, 도메인). */
  selectLabel: string;
  /** 선택된 값(제어 컴포넌트). 생략하면 `defaultSelectValue`로 시작해 내부에서 관리한다. */
  selectValue?: string;
  defaultSelectValue?: string;
  /** 선택한 값을 받는다(이벤트가 아니라 값). 같은 값을 다시 고르면 호출하지 않는다. */
  onSelectChange?: (value: string) => void;
  /** 선택 전 셀렉트 문구. */
  selectPlaceholder?: string;
  /** 모바일(md 미만)에서 목록을 여는 방식. PC(md 이상)는 항상 드롭다운이다. */
  mobileType?: SelectMobileType;
}

/**
 * 입력과 셀렉트를 한 테두리 안에 둔 필드. 입력 props(value, onChange 등)는 input에 그대로 전달되고,
 * 셀렉트는 `select*` props로 다룬다. disabled, readOnly는 둘 다에 적용된다.
 *
 * 라벨(`label`)과 함께 쓰거나, 라벨 없이 쓸 수 있다. 라벨이 없으면 입력의 `aria-label` 또는 `aria-labelledby`가 필수다.
 * 드롭다운 목록은 top layer(Popover API)에 필드 박스 전체 너비로 열려 overflow가 막힌 부모 안에서도 잘리지 않는다.
 * 열린 동안 바깥이 스크롤되거나 창 크기가 바뀌면 닫힌다. Popover API가 없는 브라우저에서는 필드 아래에 absolute로
 * 붙어 overflow가 막힌 부모 안에서 잘리거나 부모에 스크롤이 생길 수 있다(Select와 같음).
 */
export type TextFieldSelectProps = TextFieldSelectBaseProps &
  (
    | { label: React.ReactNode }
    | ({ label?: undefined } & (
        | { "aria-label": string }
        | { "aria-labelledby": string }
      ))
  );

// 값은 Figma PDS_v2 Text field+selecte 기준. 박스, 상태, 메시지는 TextField와 같고 박스 안 간격이 16px이다.
// 구분선 없이 간격으로만 나눈다. 셀렉트는 투명한 영역(radius 6, 좌우 4px, small은 2px)에 글자와 chevron.
// Figma 정의가 없어 정한 것:
// - 미선택 문구는 위치와 관계없이 placeholder 색(Select와 같음). 선택하면 text-basic.
// - start는 셀렉트가 내용 너비, end는 입력과 셀렉트가 남은 너비를 1:1로 나눈다.
// - 셀렉트는 박스 테두리로 포커스를 표시할 수 없어(입력과 구분 불가) 브라우저 기본 포커스 링을 둔다.
// - 지우기 버튼, chevron 색은 TextField, Select 규칙을 따른다. Figma의 '직접입력', 오른쪽 아이콘 슬롯은 1차에서 제외했다.
const triggerPadding: Record<TextFieldSelectSize, string> = {
  large: "px-1",
  medium: "px-1",
  small: "px-0.5",
};

const boxBase = "group/box flex items-center gap-4 border px-4";

export const TextFieldSelect = forwardRef<HTMLInputElement, TextFieldSelectProps>(
  function TextFieldSelect(
    {
      className,
      size = "large",
      selectPosition = "start",
      separator,
      label,
      hint,
      error,
      success,
      id,
      options,
      selectLabel,
      selectValue,
      defaultSelectValue,
      onSelectChange,
      selectPlaceholder = "선택",
      mobileType = "bottomSheet",
      "aria-describedby": describedByProp,
      ...other
    },
    ref,
  ): React.JSX.Element {
    const style = fieldSizes[size];
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const selectId = `${inputId}-select`;
    const messageId = `${inputId}-message`;
    const { disabled, readOnly } = other;
    const locked = Boolean(disabled || readOnly);
    // 목록은 트리거가 아니라 필드 박스 전체 폭으로 연다.
    const anchorRef = useRef<HTMLDivElement>(null);

    const popup = useSelectPopup({
      baseId: selectId,
      options,
      value: selectValue,
      defaultValue: defaultSelectValue,
      onChange: onSelectChange,
      locked,
      mobileType,
      size,
      listName: { "aria-label": selectLabel },
      sheetTitle: selectLabel,
      anchorRef,
    });

    const message = pickMessage(hint, error, success);
    const describedBy = message ? messageId : undefined;
    const { selectedOption } = popup;
    const textStyle = triggerTextStyle(disabled, readOnly, Boolean(selectedOption));
    const atEnd = selectPosition === "end";

    const trigger = (
      <button
        aria-controls={popup.controls}
        aria-describedby={describedBy}
        aria-expanded={popup.expanded}
        aria-invalid={error ? true : undefined}
        aria-label={selectLabel}
        aria-readonly={readOnly || undefined}
        className={[
          "flex min-w-0 items-center gap-1 rounded-xsmall text-left",
          // 앞에 있을 때는 글자 폭만큼 차지하되 박스의 2/5를 넘지 않는다. 넘으면 말줄임해(Figma "SKT...")
          // 전화번호처럼 짧은 입력값이 잘리지 않게 한다.
          atEnd ? "flex-1" : "max-w-2/5 shrink-0",
          triggerPadding[size],
          textStyle.cursor,
          style.text,
        ].join(" ")}
        disabled={disabled}
        id={selectId}
        role="combobox"
        type="button"
        {...popup.triggerProps}
      >
        <span className={`min-w-0 flex-1 truncate ${textStyle.text}`}>
          {selectedOption ? selectedOption.label : selectPlaceholder}
        </span>
        <ChevronIcon locked={locked} size={size} />
      </button>
    );

    const separatorText = separator ? (
      <span
        aria-hidden="true"
        className={`shrink-0 text-text-subtle ${style.text}`}
      >
        {separator}
      </span>
    ) : null;

    const input = (
      <div className="flex min-w-0 flex-1 items-center gap-2">
        <FieldInput
          aria-describedby={joinIds(describedByProp, describedBy)}
          id={inputId}
          invalid={Boolean(error)}
          ref={ref}
          size={size}
          {...other}
        />
      </div>
    );

    return (
      <div
        className={["flex flex-col gap-2", className].filter(Boolean).join(" ")}
        ref={popup.wrapperRef}
      >
        {label ? (
          <label className="text-label-small text-text-subtle" htmlFor={inputId}>
            {label}
          </label>
        ) : null}
        <div className="relative" ref={anchorRef}>
          <div
            className={[
              boxBase,
              style.box,
              fieldBox(locked, Boolean(error), fieldBoxFocusWithin),
              // Popover API 미지원 폴백(absolute)에서 목록이 박스 아래로 2px 겹칠 때 박스 테두리가 위에 보이게 한다.
              // Popover 경로는 목록이 top layer에 겹침 없이 열려 이 값이 쓰이지 않는다.
              popup.dropdownOpen ? "relative z-20" : "",
            ].join(" ")}
          >
            {/* 탭, 읽기 순서도 보이는 순서와 같도록 CSS order 대신 DOM 순서를 바꾼다. */}
            {atEnd ? (
              <>
                {input}
                {separatorText}
                {trigger}
              </>
            ) : (
              <>
                {trigger}
                {separatorText}
                {input}
              </>
            )}
          </div>
          {popup.dropdown}
        </div>
        {message ? (
          <FieldMessage id={messageId} kind={message.kind} text={message.text} />
        ) : null}
        {popup.sheet}
      </div>
    );
  },
);

TextFieldSelect.displayName = "TextFieldSelect";
