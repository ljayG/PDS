import { forwardRef, useEffect, useRef } from "react";

export type CheckboxSize = "large" | "medium";

export interface CheckboxProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size" | "type"> {
  /** 라벨 텍스트. 없으면 체크박스만 그려지므로 `aria-label`을 넘긴다. */
  children?: React.ReactNode;
  /** 여백, 정렬 같은 레이아웃용이다. 크기와 색은 props로 바꾼다. 클래스 충돌은 정리하지 않아 같은 속성은 덮어쓸 수 없다. */
  className?: string;
  size?: CheckboxSize;
  /** 일부만 선택된 상태(가로선). `checked`와 별개로 표시되며 DOM의 indeterminate 속성으로도 반영된다. */
  indeterminate?: boolean;
}

// 값은 Figma PDS_v2 Checkbox 기준 (large 24px, medium 20px, radius 6px, 라벨과 gap 8px).
// 입력 요소 자체를 스타일링(appearance-none)해서 브라우저 기본 포커스 링을 그대로 쓴다.
// 입력, 표시(svg), 라벨 텍스트는 같은 그리드의 형제라서 peer-*로 상태를 전달할 수 있다.
const input =
  "peer col-start-1 row-start-1 my-0.75 cursor-pointer appearance-none rounded-xsmall border " +
  "border-border-neutral bg-element-white " +
  "enabled:checked:border-transparent enabled:checked:bg-element-primary " +
  "enabled:indeterminate:border-transparent enabled:indeterminate:bg-element-primary " +
  "disabled:cursor-not-allowed disabled:border-border-disabled disabled:bg-element-disabled";

// 표시(체크, 가로선)는 입력 위에 겹쳐 그리고, 클릭은 입력이 받는다.
const mark =
  "pointer-events-none col-start-1 row-start-1 place-self-center stroke-current " +
  "text-element-white peer-disabled:text-text-disabled";

const sizes: Record<
  CheckboxSize,
  { input: string; check: string; dash: string; label: string }
> = {
  large: {
    input: "size-6",
    check: "size-4",
    dash: "h-0.5 w-3.5",
    label: "text-label-large",
  },
  medium: {
    input: "size-5",
    check: "size-3",
    dash: "h-0.5 w-3",
    label: "text-label-medium",
  },
};

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  function Checkbox(
    { children, className, size = "large", indeterminate = false, ...other },
    ref,
  ): React.JSX.Element {
    const style = sizes[size];
    const inputRef = useRef<HTMLInputElement | null>(null);
    // 내부 ref(indeterminate 반영용)와 소비자가 넘긴 ref를 함께 채운다.
    const setRef = (node: HTMLInputElement | null): void => {
      inputRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    };
    useEffect(() => {
      if (inputRef.current) inputRef.current.indeterminate = indeterminate;
    }, [indeterminate]);

    return (
      <label
        className={[
          "inline-grid grid-flow-col items-center gap-x-2 has-disabled:cursor-not-allowed",
          className,
        ]
          .filter(Boolean)
          .join(" ")}
      >
        <input
          className={[input, style.input].join(" ")}
          ref={setRef}
          type="checkbox"
          {...other}
        />
        {indeterminate ? (
          <svg
            aria-hidden="true"
            className={[mark, style.dash].join(" ")}
            fill="none"
            strokeLinecap="round"
            strokeWidth={size === "large" ? 2 : 1.6}
            viewBox={size === "large" ? "0 0 14 2" : "0 0 12 2"}
          >
            <path d={size === "large" ? "M1 1H13" : "M1 1H11"} />
          </svg>
        ) : (
          <svg
            aria-hidden="true"
            className={[mark, "hidden peer-checked:block", style.check].join(
              " ",
            )}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={size === "large" ? 1.8 : 1.6}
            viewBox={size === "large" ? "0 0 16 16" : "0 0 12 12"}
          >
            <path
              d={
                size === "large"
                  ? "M14.4 2.8L7.2 12.8L2 8.4"
                  : "M10.8 2.1L5.4 9.6L1.5 6.3"
              }
            />
          </svg>
        )}
        {children ? (
          <span
            className={[
              "col-start-2 row-start-1 text-text-bolder peer-disabled:text-text-disabled",
              style.label,
            ].join(" ")}
          >
            {children}
          </span>
        ) : null}
      </label>
    );
  },
);

Checkbox.displayName = "Checkbox";
