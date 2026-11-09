import { forwardRef } from "react";

export type ButtonTextVariant = "primary" | "secondary";
export type ButtonTextSize = "large" | "medium" | "small";

export interface ButtonTextProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  /** 여백, 정렬 같은 레이아웃용이다. 크기와 색은 props로 바꾼다. 클래스 충돌은 정리하지 않아 같은 속성은 덮어쓸 수 없다. */
  className?: string;
  variant?: ButtonTextVariant;
  size?: ButtonTextSize;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

// 값은 Figma PDS_v2 Button__text 기준. Tailwind가 스캔하므로 클래스는 완전한 문자열로 적는다.
const base =
  "inline-flex items-center justify-center cursor-pointer border border-transparent px-0.5 " +
  "bg-button-text-fill enabled:hover:bg-button-text-fill-hover enabled:active:bg-button-text-fill-pressed " +
  "disabled:cursor-not-allowed disabled:text-text-disabled";

const variants: Record<ButtonTextVariant, string> = {
  primary: "text-text-secondary",
  secondary: "text-text-basic",
};

const sizes: Record<ButtonTextSize, { button: string; icon: string }> = {
  large: {
    button: "h-10 gap-1 rounded-medium text-label-large",
    icon: "inline-flex shrink-0 size-5 [&>svg]:size-full",
  },
  medium: {
    button: "h-8 gap-1 rounded-small text-label-medium",
    icon: "inline-flex shrink-0 size-4.5 [&>svg]:size-full",
  },
  small: {
    button: "h-6 gap-0.5 rounded-xsmall text-label-small",
    icon: "inline-flex shrink-0 size-4 [&>svg]:size-full",
  },
};

export const ButtonText = forwardRef<HTMLButtonElement, ButtonTextProps>(
  function ButtonText(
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
        {leftIcon ? <span className={style.icon}>{leftIcon}</span> : null}
        {children}
        {rightIcon ? <span className={style.icon}>{rightIcon}</span> : null}
      </button>
    );
  },
);

ButtonText.displayName = "ButtonText";
