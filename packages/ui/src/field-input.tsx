// TextField, TextFieldSelect가 함께 쓰는 입력과 지우기 버튼. 지우기 버튼(ClearButton)과 ref 연결(assignRef)은
// TextFieldMulti, SearchBar, 이메일 자동완성도 쓴다. exports에 등록하지 않는 내부 모듈이다.
// 박스(부모)에 `group/box` 클래스가 있어야 지우기 버튼이 포커스일 때 보인다.

import { forwardRef, useCallback, useRef, useState } from "react";
import { fieldControlText, keepFocus } from "./field-message";

export type FieldSize = "large" | "medium" | "small";

// 박스 크기와 글자 크기. 값은 Figma PDS_v2 Text field 기준이고 Select 트리거도 같은 값을 쓴다. 박스 상태 색은 fieldBox.
export const fieldSizes: Record<FieldSize, { box: string; text: string; clearIcon: string }> = {
  large: { box: "h-14 rounded-xlarge", text: "text-label-large", clearIcon: "size-5" },
  medium: { box: "h-12 rounded-large", text: "text-label-medium", clearIcon: "size-4.5" },
  small: { box: "h-10 rounded-medium", text: "text-label-small", clearIcon: "size-4" },
};

/** 값을 네이티브 setter로 바꾸고 input 이벤트를 내보내 onChange가 제어/비제어 모두에서 동작하게 한다. */
export function setInputValue(input: HTMLInputElement, value: string): void {
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(input, value);
  input.dispatchEvent(new Event("input", { bubbles: true }));
}

/** 소비자가 넘긴 ref(함수 또는 객체)에 노드를 넣는다. 내부 ref와 함께 채울 때 쓴다. */
export function assignRef<T>(ref: React.ForwardedRef<T>, node: T | null): void {
  if (typeof ref === "function") ref(node);
  else if (ref) ref.current = node;
}

/**
 * 내부 ref와 소비자 ref를 함께 채우는 ref 콜백. 소비자 ref가 바뀔 때만 새로 만든다
 * (렌더마다 새로 만들면 React가 ref를 null→node로 다시 붙여 소비자 콜백 ref의 부수효과가 반복된다).
 */
export function useMergedRef<T>(inner: React.MutableRefObject<T | null>, ref: React.ForwardedRef<T>): (node: T | null) => void {
  return useCallback(
    (node: T | null) => {
      inner.current = node;
      assignRef(ref, node);
    },
    [inner, ref],
  );
}

/** 값이 있고 박스 안에 포커스가 있을 때만 보이는 지우기 버튼. 누르는 동안 입력 포커스를 유지한다. */
export function ClearButton({
  size,
  onClick,
  className,
}: {
  size: FieldSize;
  onClick: () => void;
  /** 레이아웃용(예: ml-auto). */
  className?: string;
}): React.JSX.Element {
  return (
    <button
      aria-label="입력 내용 지우기"
      className={["hidden shrink-0 group-focus-within/box:flex", className].filter(Boolean).join(" ")}
      onClick={onClick}
      // 클릭하는 동안 입력의 포커스를 유지해 버튼이 사라지지 않게 한다.
      onMouseDown={keepFocus}
      tabIndex={-1}
      type="button"
    >
      <ClearIcon className={fieldSizes[size].clearIcon} />
    </button>
  );
}

interface FieldInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size"> {
  size: FieldSize;
  invalid: boolean;
  /** 입력 글자 정렬. */
  align?: "left" | "right";
  /**
   * 입력 위에 함께 쌓을 요소(TextField full 레이아웃의 박스 안 라벨). 값 유무를 받아 그린다.
   * 있으면 둘을 세로로 묶고 지우기 버튼은 그 옆에 둔다.
   */
  header?: (hasValue: boolean) => React.ReactNode;
}

/** input과 지우기 버튼(값이 있고 포커스일 때만 보임)을 형제 요소로 렌더한다. */
export const FieldInput = forwardRef<HTMLInputElement, FieldInputProps>(function FieldInput(
  { size, invalid, align = "left", header, disabled, readOnly, onChange, value, defaultValue, ...other },
  ref,
): React.JSX.Element {
  const style = fieldSizes[size];
  const inputRef = useRef<HTMLInputElement | null>(null);
  // 내부 ref(지우기 동작용)와 소비자가 넘긴 ref를 함께 채운다.
  const setRef = useMergedRef(inputRef, ref);

  // 지우기 버튼은 값이 있을 때만 보인다. 제어 컴포넌트면 value를, 아니면 입력 이벤트로 추적한다.
  const [filled, setFilled] = useState(
    defaultValue !== undefined && String(defaultValue) !== "",
  );
  const hasValue = value !== undefined ? String(value) !== "" : filled;
  const locked = Boolean(disabled || readOnly);

  const clear = (): void => {
    const input = inputRef.current;
    if (!input) return;
    setInputValue(input, "");
    input.focus();
  };

  const input = (
    <input
      aria-invalid={invalid ? true : undefined}
      className={[
        "min-w-0 flex-1 bg-transparent outline-none",
        fieldControlText,
        invalid ? "caret-icon-danger" : "caret-icon-primary",
        align === "right" ? "text-right" : "",
        style.text,
      ]
        .filter(Boolean)
        .join(" ")}
      defaultValue={defaultValue}
      disabled={disabled}
      onChange={(event) => {
        setFilled(event.target.value !== "");
        onChange?.(event);
      }}
      readOnly={readOnly}
      ref={setRef}
      value={value}
      {...other}
    />
  );

  return (
    <>
      {header ? (
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          {header(hasValue)}
          {input}
        </div>
      ) : (
        input
      )}
      {hasValue && !locked ? <ClearButton onClick={clear} size={size} /> : null}
    </>
  );
});

/** 지우기 아이콘(회색 원 안의 흰 X). */
function ClearIcon({ className }: { className: string }): React.JSX.Element {
  return (
    <svg
      aria-hidden="true"
      className={[className, "text-icon-gray-fill"].join(" ")}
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
  );
}
