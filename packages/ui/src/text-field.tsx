import { forwardRef, useId, useRef, useState } from "react";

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
// 테두리는 항상 1px이고, 2px로 보이는 상태는 안쪽 그림자 1px을 더해 입력 위치가 움직이지 않게 한다.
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
const boxError =
  "border-input-border-error bg-input-surface " +
  "shadow-[inset_0_0_0_1px_var(--color-input-border-error)]";
const boxLocked = "border-input-border-disabled bg-input-surface-disabled";

type MessageKind = "hint" | "error" | "success";

const messageStyle: Record<MessageKind, { icon: string; text: string }> = {
  hint: { icon: "text-text-subtle", text: "text-text-subtle" },
  error: { icon: "text-icon-danger", text: "text-text-danger" },
  success: { icon: "text-icon-success", text: "text-text-success" },
};

// 상태 아이콘(16px 영역에 13.33px 원). 원 색은 text 색, 안쪽 기호는 흰색이다.
function StatusIcon({ kind }: { kind: MessageKind }): React.JSX.Element {
  return (
    <svg
      aria-hidden="true"
      className={`size-4 shrink-0 ${messageStyle[kind].icon}`}
      fill="none"
      viewBox="-1.3333 -1.3333 16 16"
    >
      {kind === "hint" ? (
        <>
          <circle
            cx="6.6667"
            cy="6.6667"
            r="6.1"
            stroke="currentColor"
            strokeWidth="1.1"
          />
          <path
            d="M6.6667 6V9.6M6.6667 3.9V4.4"
            stroke="currentColor"
            strokeLinecap="round"
            strokeWidth="1.2"
          />
        </>
      ) : (
        <>
          <circle cx="6.6667" cy="6.6667" fill="currentColor" r="6.6667" />
          <path
            className="fill-icon-inverse"
            clipRule="evenodd"
            d={
              kind === "error"
                ? "M5.04327 4.28967C4.83499 4.08139 4.4973 4.08139 4.28902 4.28967C4.08074 4.49795 4.08074 4.83564 4.28902 5.04392L5.91242 6.66732L4.29006 8.28967C4.08178 8.49795 4.08178 8.83564 4.29006 9.04392C4.49834 9.2522 4.83603 9.2522 5.04431 9.04392L6.66667 7.42157L8.28902 9.04392C8.4973 9.2522 8.83499 9.2522 9.04327 9.04392C9.25155 8.83564 9.25155 8.49795 9.04327 8.28967L7.42091 6.66732L9.04431 5.04392C9.25259 4.83564 9.25259 4.49795 9.04431 4.28967C8.83603 4.08139 8.49834 4.08139 8.29006 4.28967L6.66667 5.91307L5.04327 4.28967Z"
                : "M9.16861 4.22632C9.4118 4.39251 9.47424 4.72437 9.30805 4.96757L6.57472 8.96757C6.48519 9.09859 6.34197 9.18293 6.18397 9.19769C6.02597 9.21245 5.86961 9.15608 5.75737 9.04391L4.08966 7.37724C3.88132 7.16903 3.88121 6.83134 4.08943 6.62299C4.29764 6.41465 4.63533 6.41454 4.84367 6.62276L6.0567 7.83503L8.42736 4.36577C8.59355 4.12257 8.92541 4.06014 9.16861 4.22632Z"
            }
            fillRule="evenodd"
          />
        </>
      )}
    </svg>
  );
}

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

    const message = error ?? success ?? hint;
    let messageKind: MessageKind = "hint";
    if (error) messageKind = "error";
    else if (success) messageKind = "success";
    let boxState = boxNormal;
    if (locked) boxState = boxLocked;
    else if (error) boxState = boxError;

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
              "text-text-basic placeholder:text-text-disabled",
              "disabled:text-text-disabled-on disabled:placeholder:text-text-disabled-on",
              "read-only:text-text-subtle",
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
          <p
            className={[
              "flex items-start gap-1 text-label-xsmall",
              messageStyle[messageKind].text,
            ].join(" ")}
            id={messageId}
          >
            <span className="flex items-center pt-0.5">
              <StatusIcon kind={messageKind} />
            </span>
            <span className="min-w-0 flex-1 break-words">{message}</span>
          </p>
        ) : null}
      </div>
    );
  },
);

TextField.displayName = "TextField";
