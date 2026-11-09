import { forwardRef } from "react";

export interface ButtonFloatingProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** 텍스트가 없는 버튼이라 접근성을 위해 필수다. */
  "aria-label": string;
  /** 아이콘(svg)을 넘긴다. */
  children: React.ReactNode;
}

// 값은 Figma PDS_v2 Button__floating 기준 (default / hovered / pressed).
const base =
  "inline-flex size-14 items-center justify-center cursor-pointer rounded-full " +
  "border border-border-neutral-light bg-action-default shadow-floating [&>svg]:size-6 " +
  "enabled:hover:bg-action-primary-hover enabled:active:bg-action-primary-pressed " +
  "disabled:cursor-not-allowed";

export const ButtonFloating = forwardRef<
  HTMLButtonElement,
  ButtonFloatingProps
>(function ButtonFloating(
  { children, className, ...other },
  ref,
): React.JSX.Element {
  return (
    <button
      className={[base, className].filter(Boolean).join(" ")}
      ref={ref}
      type="button"
      {...other}
    >
      {children}
    </button>
  );
});

ButtonFloating.displayName = "ButtonFloating";
