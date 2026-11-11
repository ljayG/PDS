"use client";

import { forwardRef, useId } from "react";
import { FieldInput, fieldSizes, type FieldSize } from "./field-input";
import {
  FieldMessage,
  fieldBox,
  fieldBoxFocusWithin,
  pickMessage,
} from "./field-message";

export type TextFieldSize = FieldSize;
export type TextFieldAlign = "left" | "right";

interface TextFieldBaseProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size"> {
  /** 여백, 정렬 같은 레이아웃용이다. 크기와 색은 props로 바꾼다. 클래스 충돌은 정리하지 않아 같은 속성은 덮어쓸 수 없다. */
  className?: string;
  size?: TextFieldSize;
  /** `right`는 숫자, 금액처럼 오른쪽 정렬이 자연스러운 입력에 쓴다. */
  align?: TextFieldAlign;
  /** 입력값 뒤에 붙는 단위(예: 원). */
  unit?: string;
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
export type TextFieldProps = TextFieldBaseProps &
  (
    | { label: React.ReactNode }
    | ({ label?: undefined } & (
        | { "aria-label": string }
        | { "aria-labelledby": string }
      ))
  );

// Tailwind는 완성된 클래스 문자열만 감지하므로 조립하지 않고 그대로 적는다.
const boxBase = "group/box flex items-center gap-2 border px-4";

export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(
  function TextField(
    {
      className,
      size = "large",
      align = "left",
      label,
      unit,
      hint,
      error,
      success,
      id,
      ...other
    },
    ref,
  ): React.JSX.Element {
    const style = fieldSizes[size];
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const messageId = `${inputId}-message`;
    const locked = Boolean(other.disabled || other.readOnly);

    const message = pickMessage(hint, error, success);
    const boxState = fieldBox(locked, Boolean(error), fieldBoxFocusWithin);

    return (
      <div className={["flex flex-col gap-2", className].filter(Boolean).join(" ")}>
        {label ? (
          <label className="text-label-small text-text-subtle" htmlFor={inputId}>
            {label}
          </label>
        ) : null}
        <div
          className={[boxBase, style.box, boxState].join(" ")}
        >
          <FieldInput
            align={align}
            aria-describedby={message ? messageId : undefined}
            id={inputId}
            invalid={Boolean(error)}
            ref={ref}
            size={size}
            {...other}
          />
          {unit ? (
            <span
              className={[
                "shrink-0 whitespace-nowrap text-text-subtle",
                style.text,
              ].join(" ")}
            >
              {unit}
            </span>
          ) : null}
        </div>
        {message ? (
          <FieldMessage id={messageId} kind={message.kind} text={message.text} />
        ) : null}
      </div>
    );
  },
);

TextField.displayName = "TextField";
