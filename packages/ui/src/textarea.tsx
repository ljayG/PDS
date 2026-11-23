"use client";

import { forwardRef, useId, useState } from "react";
import {
  FieldMessage,
  fieldBox,
  fieldControlText,
  pickMessage,
  joinIds,
} from "./field-message";

interface TextareaBaseProps
  extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "maxLength"> {
  /** 여백, 정렬 같은 레이아웃용이다. 크기와 색은 props로 바꾼다. 클래스 충돌은 정리하지 않아 같은 속성은 덮어쓸 수 없다. */
  className?: string;
  /**
   * 최대 글자 수. 있으면 글자수 카운터(예: 12/100)를 표시한다.
   * 입력을 막지 않고, 넘으면 카운터가 빨갛게 바뀌고 `aria-invalid`가 된다. 오류 문구는 `error`로 넣는다.
   */
  maxLength?: number;
  /** 입력 안내. 오류나 완료 메시지가 있으면 그것이 대신 표시된다. */
  hint?: string;
  /** 오류 메시지. 있으면 오류 상태(빨간 테두리)가 된다. 힌트보다 우선한다. */
  error?: string;
  /** 완료 메시지. 있으면 완료 상태(초록 메시지)가 된다. */
  success?: string;
}

/**
 * 라벨(`label`)과 함께 쓰거나, 라벨 없이 쓸 수 있다.
 * 라벨이 없으면 스크린리더가 읽을 이름이 필요하므로 `aria-label` 또는 `aria-labelledby`가 필수다.
 */
export type TextareaProps = TextareaBaseProps &
  (
    | { label: React.ReactNode }
    | ({ label?: undefined } & (
        | { "aria-label": string }
        | { "aria-labelledby": string }
      ))
  );

// 값은 Figma PDS_v2 Text area 기준. 크기 변형은 없고 높이 144px(최소 96px)에서 세로로만 늘이고 줄일 수 있다.
// Tailwind는 완성된 클래스 문자열만 감지하므로 조립하지 않고 그대로 적는다.
const boxNormal =
  "border-input-border bg-input-surface " +
  "focus:border-input-border-active " +
  "focus:shadow-[inset_0_0_0_1px_var(--color-input-border-active)]";

// 카운터 색: 비어 있으면 흐리게, 포커스 중이면 숫자를 보라색, 오류나 초과면 빨간색, 그 밖에는 회색.
// rest는 카운터 전체("/100" 포함), count는 숫자에만 덮어쓰는 색이다.
function counterColors(
  count: number,
  danger: boolean,
  locked: boolean,
): { count: string; rest: string } {
  if (locked) return { count: "", rest: "text-text-subtler" };
  if (danger) return { count: "text-text-danger", rest: "text-text-subtler" };
  if (count === 0) {
    return {
      count: "group-focus-within/field:text-text-primary",
      rest: "text-text-disabled group-focus-within/field:text-text-subtler",
    };
  }
  return {
    count: "group-focus-within/field:text-text-primary",
    rest: "text-text-subtler",
  };
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  function Textarea(
    {
      className,
      label,
      maxLength,
      hint,
      error,
      success,
      disabled,
      readOnly,
      onChange,
      id,
      value,
      defaultValue,
      "aria-describedby": describedByProp,
      ...other
    },
    ref,
  ): React.JSX.Element {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const messageId = `${inputId}-message`;
    const counterId = `${inputId}-counter`;

    // 제어 컴포넌트면 value로, 아니면 입력 이벤트로 글자 수를 센다.
    const [typedLength, setTypedLength] = useState(
      defaultValue === undefined ? 0 : String(defaultValue).length,
    );
    const count = value === undefined ? typedLength : String(value).length;
    const hasCounter = maxLength !== undefined;
    const over = hasCounter && count > maxLength;
    const locked = Boolean(disabled || readOnly);
    const invalid = Boolean(error) || over;

    const message = pickMessage(hint, error, success);
    const describedBy = joinIds(describedByProp, message && messageId, hasCounter && counterId);

    const boxState = fieldBox(locked, invalid, boxNormal);

    const colors = counterColors(count, invalid, locked);

    return (
      <div
        className={["group/field flex flex-col gap-2", className]
          .filter(Boolean)
          .join(" ")}
      >
        {label ? (
          <label className="text-label-small text-text-subtle" htmlFor={inputId}>
            {label}
          </label>
        ) : null}
        <textarea
          aria-describedby={describedBy}
          aria-invalid={invalid ? true : undefined}
          className={[
            "block h-36 min-h-24 w-full rounded-medium border px-4 py-2 outline-none",
            "text-label-medium",
            fieldControlText,
            locked ? "resize-none" : "resize-y",
            invalid ? "caret-icon-danger" : "caret-icon-primary",
            boxState,
          ].join(" ")}
          defaultValue={defaultValue}
          disabled={disabled}
          id={inputId}
          onChange={(event) => {
            // 카운터가 없거나 제어 컴포넌트면 길이를 쓰지 않으므로 다시 렌더링하지 않는다.
            if (hasCounter && value === undefined) {
              setTypedLength(event.target.value.length);
            }
            onChange?.(event);
          }}
          readOnly={readOnly}
          ref={ref}
          value={value}
          {...other}
        />
        {message || hasCounter ? (
          <div className="flex items-start gap-4">
            {message ? (
              <FieldMessage
                className="min-w-0 flex-1"
                id={messageId}
                kind={message.kind}
                text={message.text}
              />
            ) : null}
            {hasCounter ? (
              <span className="ml-auto shrink-0 text-body-small" id={counterId}>
                {/* 화면에는 12/100으로, 스크린리더에는 문장으로 읽힌다. */}
                <span aria-hidden="true" className={`flex gap-0.5 ${colors.rest}`}>
                  <span className={colors.count}>{count}</span>
                  <span>/</span>
                  <span>{maxLength}</span>
                </span>
                <span className="sr-only">
                  {`${maxLength}자 중 ${count}자 입력`}
                  {over ? `, ${count - maxLength}자 초과` : ""}
                </span>
              </span>
            ) : null}
          </div>
        ) : null}
        {/* 초과 상태가 되는 순간에만 한 번 읽히도록 문구를 고정한다. */}
        <span aria-live="polite" className="sr-only">
          {over ? `최대 ${maxLength}자를 넘었습니다` : ""}
        </span>
      </div>
    );
  },
);

Textarea.displayName = "Textarea";
