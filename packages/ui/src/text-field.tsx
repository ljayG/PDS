"use client";

import { forwardRef, useId, useRef, useState } from "react";
import {
  FieldMessage,
  fieldBox,
  fieldControlText,
  pickMessage,
} from "./field-message";

export type TextFieldSize = "large" | "medium" | "small";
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

// 값은 Figma PDS_v2 Text field 기준. 포커스(보라색 2px), 오류(빨간색 2px), 완료, disabled, read only 상태를 따른다.
const sizes: Record<
  TextFieldSize,
  { box: string; text: string; clearIcon: string }
> = {
  large: {
    box: "h-14 rounded-xlarge",
    text: "text-label-large",
    clearIcon: "size-5",
  },
  medium: {
    box: "h-12 rounded-large",
    text: "text-label-medium",
    clearIcon: "size-4.5",
  },
  small: {
    box: "h-10 rounded-medium",
    text: "text-label-small",
    clearIcon: "size-4",
  },
};

// Tailwind는 완성된 클래스 문자열만 감지하므로 조립하지 않고 그대로 적는다.
const boxBase = "group/box flex items-center gap-2 border px-4";
const boxNormal =
  "border-input-border bg-input-surface " +
  "focus-within:border-input-border-active " +
  "focus-within:shadow-[inset_0_0_0_1px_var(--color-input-border-active)]";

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
      disabled,
      readOnly,
      onChange,
      id,
      value,
      defaultValue,
      ...other
    },
    ref,
  ): React.JSX.Element {
    const style = sizes[size];
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const messageId = `${inputId}-message`;
    const inputRef = useRef<HTMLInputElement | null>(null);
    // 내부 ref(지우기 동작용)와 소비자가 넘긴 ref를 함께 채운다.
    const setRef = (node: HTMLInputElement | null): void => {
      inputRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    };

    // 지우기 버튼은 값이 있을 때만 보인다. 제어 컴포넌트면 value를, 아니면 입력 이벤트로 추적한다.
    const [filled, setFilled] = useState(
      defaultValue !== undefined && String(defaultValue) !== "",
    );
    const hasValue = value !== undefined ? String(value) !== "" : filled;
    const locked = Boolean(disabled || readOnly);

    // 값을 네이티브 setter로 비우고 input 이벤트를 내보내 onChange가 제어/비제어 모두에서 동작하게 한다.
    const clear = (): void => {
      const input = inputRef.current;
      if (!input) return;
      Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )?.set?.call(input, "");
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.focus();
    };

    const message = pickMessage(hint, error, success);
    const boxState = fieldBox(locked, Boolean(error), boxNormal);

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
          <input
            aria-describedby={message ? messageId : undefined}
            aria-invalid={error ? true : undefined}
            className={[
              "min-w-0 flex-1 bg-transparent outline-none",
              fieldControlText,
              error ? "caret-icon-danger" : "caret-icon-primary",
              align === "right" ? "text-right" : "",
              style.text,
            ]
              .filter(Boolean)
              .join(" ")}
            defaultValue={defaultValue}
            disabled={disabled}
            id={inputId}
            onChange={(event) => {
              setFilled(event.target.value !== "");
              onChange?.(event);
            }}
            readOnly={readOnly}
            ref={setRef}
            value={value}
            {...other}
          />
          {hasValue && !locked ? (
            <button
              aria-label="입력 내용 지우기"
              className="hidden shrink-0 group-focus-within/box:flex"
              onClick={clear}
              // 클릭하는 동안 입력의 포커스를 유지해 버튼이 사라지지 않게 한다.
              onMouseDown={(event) => {
                event.preventDefault();
              }}
              tabIndex={-1}
              type="button"
            >
              <svg
                aria-hidden="true"
                className={[style.clearIcon, "text-icon-gray-fill"].join(" ")}
                fill="none"
                viewBox="-1.6667 -1.6667 20 20"
              >
                <circle cx="8.3333" cy="8.3333" fill="currentColor" r="8.3333" />
                <path
                  className="fill-icon-inverse"
                  clipRule="evenodd"
                  d="M4.5286 4.5286C4.78895 4.26825 5.21106 4.26825 5.47141 4.5286L8.33334 7.39053L11.1953 4.5286C11.4556 4.26825 11.8777 4.26825 12.1381 4.5286C12.3984 4.78895 12.3984 5.21106 12.1381 5.47141L9.27615 8.33334L12.1381 11.1953C12.3984 11.4556 12.3984 11.8777 12.1381 12.1381C11.8777 12.3984 11.4556 12.3984 11.1953 12.1381L8.33334 9.27615L5.47141 12.1381C5.21106 12.3984 4.78895 12.3984 4.5286 12.1381C4.26825 11.8777 4.26825 11.4556 4.5286 11.1953L7.39053 8.33334L4.5286 5.47141C4.26825 5.21106 4.26825 4.78895 4.5286 4.5286Z"
                  fillRule="evenodd"
                />
              </svg>
            </button>
          ) : null}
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
