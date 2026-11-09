import { forwardRef } from "react";

export type ButtonIconVariant = "ghost" | "outlined";
export type ButtonIconSize = "large" | "medium" | "small";

export interface ButtonIconProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** 텍스트가 없는 버튼이라 접근성을 위해 필수다. */
  "aria-label": string;
  /** 아이콘(svg)을 넘긴다. */
  children: React.ReactNode;
  /** 여백, 정렬 같은 레이아웃용이다. 크기와 색은 props로 바꾼다. 클래스 충돌은 정리하지 않아 같은 속성은 덮어쓸 수 없다. */
  className?: string;
  variant?: ButtonIconVariant;
  size?: ButtonIconSize;
}

// 값은 Figma PDS_v2 Button__icon 기준 (default / hovered / pressed). Figma에 disabled는 없다.
const base =
  "inline-flex items-center justify-center cursor-pointer bg-transparent " +
  "enabled:hover:bg-action-neutral-hover enabled:active:bg-action-neutral-pressed " +
  "disabled:cursor-not-allowed";

// ghost는 모서리가 둥근 사각형, outlined는 테두리가 있는 원형.
// ghost medium/small의 radius는 Figma 코드 값(1px)이 화면과 달라 크기에 맞춘 추정값이다.
const variants: Record<
  ButtonIconVariant,
  Record<ButtonIconSize, string>
> = {
  ghost: {
    large: "size-12 rounded-medium [&>svg]:size-6",
    medium: "size-10 rounded-small [&>svg]:size-5",
    small: "size-8 rounded-xsmall [&>svg]:size-5",
  },
  outlined: {
    large: "size-12 rounded-full border border-border-neutral-light [&>svg]:size-6",
    medium: "size-10 rounded-full border border-border-neutral-light [&>svg]:size-4",
    small: "size-8 rounded-full border border-border-neutral-light [&>svg]:size-4",
  },
};

export const ButtonIcon = forwardRef<HTMLButtonElement, ButtonIconProps>(
  function ButtonIcon(
    { children, variant = "ghost", size = "large", className, ...other },
    ref,
  ): React.JSX.Element {
    return (
      <button
        className={[base, variants[variant][size], className]
          .filter(Boolean)
          .join(" ")}
        ref={ref}
        type="button"
        {...other}
      >
        {children}
      </button>
    );
  },
);

ButtonIcon.displayName = "ButtonIcon";
