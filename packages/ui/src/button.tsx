import { forwardRef } from "react";

export type ButtonVariant = "primary" | "secondary" | "tertiary";
export type ButtonSize = "large" | "medium" | "small" | "xsmall";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  /** 여백, 정렬 같은 레이아웃용이다. 크기와 색은 props로 바꾼다. 클래스 충돌은 정리하지 않아 같은 속성은 덮어쓸 수 없다. */
  className?: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

// Tailwind가 클래스를 스캔하므로 클래스 문자열은 조합하지 않고 완전한 형태로 적는다.
// 값은 Figma PDS_v2 Button 기준 (간격은 Tailwind 스케일: h-14=56px, px-5=20px, gap-1=4px).
const base =
  "inline-flex items-center justify-center cursor-pointer disabled:cursor-not-allowed " +
  "disabled:bg-button-disabled-fill disabled:text-text-disabled-on";

const variants: Record<ButtonVariant, string> = {
  primary:
    "bg-button-primary-fill text-text-inverse-static " +
    "enabled:hover:bg-button-primary-fill-hover enabled:active:bg-button-primary-fill-pressed",
  secondary:
    "border border-button-secondary-border bg-button-secondary-fill text-text-secondary " +
    "enabled:hover:bg-button-secondary-fill-hover enabled:active:bg-button-secondary-fill-pressed " +
    "disabled:border-button-disabled-border",
  tertiary:
    "border border-button-tertiary-border bg-button-tertiary-fill text-text-basic " +
    "enabled:hover:bg-button-tertiary-fill-hover enabled:active:bg-button-tertiary-fill-pressed " +
    "disabled:border-button-disabled-border",
};

const sizes: Record<ButtonSize, { button: string; left: string; right: string }> = {
  large: {
    button: "h-14 gap-1 px-5 rounded-xlarge text-label-large",
    left: "size-6",
    right: "size-5",
  },
  medium: {
    button: "h-12 gap-1 px-4 rounded-large text-label-medium",
    left: "size-5",
    right: "size-4.5",
  },
  small: {
    button: "h-10 gap-1 px-3 rounded-medium text-label-small",
    left: "size-4",
    right: "size-4",
  },
  xsmall: {
    button: "h-8 gap-0.5 px-2.5 rounded-small text-label-xsmall",
    left: "size-4",
    right: "size-3.5",
  },
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    children,
    variant = "primary",
    size = "large",
    leftIcon,
    rightIcon,
    className,
    ...other
  },
  ref,
): React.JSX.Element {
  const style = sizes[size];
  return (
    <button
      className={[base, variants[variant], style.button, className]
        .filter(Boolean)
        .join(" ")}
      ref={ref}
      type="button"
      {...other}
    >
      {leftIcon ? (
        <span className={`inline-flex shrink-0 [&>svg]:size-full ${style.left}`}>
          {leftIcon}
        </span>
      ) : null}
      {children}
      {rightIcon ? (
        <span className={`inline-flex shrink-0 [&>svg]:size-full ${style.right}`}>
          {rightIcon}
        </span>
      ) : null}
    </button>
  );
});

Button.displayName = "Button";
