"use client";

import { forwardRef, useEffect, useRef } from "react";

export type CheckboxSize = "large" | "medium";
/** box: 테두리가 있는 사각형 체크박스, check: 박스 없이 체크 표시만 있는 형태. */
export type CheckboxVariant = "box" | "check";

interface CheckboxBaseProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size" | "type"> {
  /** 여백, 정렬 같은 레이아웃용이다. 크기와 색은 props로 바꾼다. 클래스 충돌은 정리하지 않아 같은 속성은 덮어쓸 수 없다. */
  className?: string;
  variant?: CheckboxVariant;
  size?: CheckboxSize;
  /** 일부만 선택된 상태(가로선). `variant="box"`에서만 표시되며(Figma에 check 형태의 정의가 없다), DOM의 indeterminate 속성으로도 반영된다. */
  indeterminate?: boolean;
}

/**
 * 라벨(`children`)과 함께 쓰거나, 라벨 없이 단독으로 쓸 수 있다.
 * 단독일 때는 스크린리더가 읽을 이름이 필요하므로 `aria-label` 또는 `aria-labelledby`가 필수다.
 * 단독이면 위아래 여백이 없어 Figma의 checkbox__item과 같은 크기(large 24px, medium 20px)가 된다.
 */
export type CheckboxProps = CheckboxBaseProps &
  (
    | { children: React.ReactNode }
    | ({ children?: undefined } & (
        | { "aria-label": string }
        | { "aria-labelledby": string }
      ))
  );

// 값은 Figma PDS_v2 Checkbox 기준 (large 24px, medium 20px, 박스 radius 6px, 라벨과 gap 8px).
// 입력 요소 자체를 스타일링(appearance-none)해서 브라우저 기본 포커스 링을 그대로 쓴다.
// 입력, 표시(svg), 라벨 텍스트는 같은 그리드의 형제라서 peer-*로 상태를 전달할 수 있다.
const boxInput =
  "peer col-start-1 row-start-1 cursor-pointer appearance-none rounded-xsmall border " +
  "transition-colors duration-200 " +
  "border-border-neutral bg-element-white " +
  "enabled:checked:border-transparent enabled:checked:bg-element-primary " +
  "enabled:indeterminate:border-transparent enabled:indeterminate:bg-element-primary " +
  "disabled:cursor-not-allowed disabled:border-border-disabled disabled:bg-element-disabled";

// check 형태는 박스를 그리지 않고 입력 영역(포커스 링 용도)만 남긴다.
const checkInput =
  "peer col-start-1 row-start-1 cursor-pointer appearance-none rounded-min " +
  "disabled:cursor-not-allowed";

// 라벨이 있을 때만 위아래 여백을 둔다(box 3px, check 2px). 단독이면 입력 크기 그대로다.
const verticalMargin: Record<CheckboxVariant, string> = {
  box: "my-0.75",
  check: "my-0.5",
};

// 표시(체크, 가로선)는 입력 위에 겹쳐 그리고, 클릭은 입력이 받는다.
const markBase =
  "pointer-events-none col-start-1 row-start-1 place-self-center stroke-current";
const boxMark = `${markBase} text-element-white peer-disabled:text-text-disabled`;
// 선택 안 됨은 연한 회색, 선택됨은 보라색 체크. 둘은 선 굵기와 경로가 달라 svg를 따로 둔다.
// Figma에 disabled 정의가 없어 비활성은 연한 회색으로 둔다(추정).
// 연한 회색은 light 값이 같은(gray-20) 시맨틱 토큰을 쓴다: 선택 안 됨은 input-border, 비활성은 element-disabled.
const checkMarkOff = `${markBase} text-input-border transition-opacity duration-200 peer-checked:opacity-0 peer-disabled:text-element-disabled`;
const checkMarkOn = `${markBase} text-element-primary opacity-0 transition-opacity duration-200 peer-checked:opacity-100 peer-disabled:text-element-disabled`;

interface Stroke {
  d: string;
  width: number;
}

const sizes: Record<
  CheckboxSize,
  {
    input: string;
    box: { check: string; dash: string };
    check: { svg: string; viewBox: string; off: Stroke; on: Stroke };
    label: string;
  }
> = {
  large: {
    input: "size-6",
    box: { check: "size-4", dash: "h-0.5 w-3.5" },
    check: {
      svg: "size-6",
      viewBox: "0 0 24 24",
      off: { d: "M19.48 6L10.84 18L4.6 12.72", width: 2.2 },
      on: { d: "M19.48 6L10.84 18L4.6 12.72", width: 2.6 },
    },
    label: "text-label-large",
  },
  medium: {
    input: "size-5",
    box: { check: "size-3", dash: "h-0.5 w-3" },
    check: {
      svg: "size-4",
      viewBox: "0 0 16 16",
      off: { d: "M14.4 2.8L7.2 12.8L2 8.4", width: 2 },
      on: { d: "M14 3.2L6.8 13.2L1.6 8.8", width: 2.4 },
    },
    label: "text-label-medium",
  },
};

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  function Checkbox(
    {
      children,
      className,
      variant = "box",
      size = "large",
      indeterminate = false,
      ...other
    },
    ref,
  ): React.JSX.Element {
    const style = sizes[size];
    const isBox = variant === "box";
    const inputRef = useRef<HTMLInputElement | null>(null);
    // 내부 ref(indeterminate 반영용)와 소비자가 넘긴 ref를 함께 채운다.
    const setRef = (node: HTMLInputElement | null): void => {
      inputRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    };
    useEffect(() => {
      if (inputRef.current)
        inputRef.current.indeterminate = isBox && indeterminate;
    }, [isBox, indeterminate]);

    return (
      <label
        className={[
          "inline-grid grid-flow-col items-center justify-start gap-x-2 has-disabled:cursor-not-allowed",
          className,
        ]
          .filter(Boolean)
          .join(" ")}
      >
        <input
          className={[
            isBox ? boxInput : checkInput,
            children ? verticalMargin[variant] : "",
            style.input,
          ]
            .filter(Boolean)
            .join(" ")}
          ref={setRef}
          type="checkbox"
          {...other}
        />
        {isBox && indeterminate ? (
          <svg
            aria-hidden="true"
            className={[boxMark, style.box.dash].join(" ")}
            fill="none"
            strokeLinecap="round"
            strokeWidth={size === "large" ? 2 : 1.6}
            viewBox={size === "large" ? "0 0 14 2" : "0 0 12 2"}
          >
            <path d={size === "large" ? "M1 1H13" : "M1 1H11"} />
          </svg>
        ) : null}
        {isBox && !indeterminate ? (
          <svg
            aria-hidden="true"
            className={[
              boxMark,
              "opacity-0 transition-opacity duration-200 peer-checked:opacity-100",
              style.box.check,
            ].join(" ")}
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
        ) : null}
        {!isBox ? (
          <>
            <svg
              aria-hidden="true"
              className={[checkMarkOff, style.check.svg].join(" ")}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={style.check.off.width}
              viewBox={style.check.viewBox}
            >
              <path d={style.check.off.d} />
            </svg>
            <svg
              aria-hidden="true"
              className={[checkMarkOn, style.check.svg].join(" ")}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={style.check.on.width}
              viewBox={style.check.viewBox}
            >
              <path d={style.check.on.d} />
            </svg>
          </>
        ) : null}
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
