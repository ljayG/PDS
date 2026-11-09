import { forwardRef } from "react";

export interface ButtonFloatingProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** 텍스트가 없는 버튼이라 접근성을 위해 필수다. */
  "aria-label": string;
  /** 아이콘(svg)을 넘긴다. */
  children: React.ReactNode;
  /** 여백, 정렬 같은 레이아웃용이다. 크기와 색은 props로 바꾼다. 클래스 충돌은 정리하지 않아 같은 속성은 덮어쓸 수 없다. */
  className?: string;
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
