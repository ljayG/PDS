import { forwardRef } from "react";

export type ButtonLinkVariant = "default" | "subtle";
export type ButtonLinkSize = "large" | "medium" | "small";

export interface ButtonLinkProps
  extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  /** 이동할 주소. 신뢰할 수 없는 값(사용자 입력, 외부 데이터)에서 온 주소는 쓰는 쪽에서 검증한다(javascript: 등). React 19는 javascript: 주소를 막지만 React 18은 그대로 렌더한다. */
  href?: string;
  children: React.ReactNode;
  /** 여백, 정렬 같은 레이아웃용이다. 크기와 색은 props로 바꾼다. 클래스 충돌은 정리하지 않아 같은 속성은 덮어쓸 수 없다. */
  className?: string;
  variant?: ButtonLinkVariant;
  size?: ButtonLinkSize;
  /** 보통 새 창 아이콘(svg)을 넘긴다. */
  rightIcon?: React.ReactNode;
  /** 링크에는 disabled 속성이 없어 href를 제거하고 aria-disabled로 표시한다. */
  disabled?: boolean;
}

// 값은 Figma PDS_v2 Button__link 기준. Tailwind가 스캔하므로 클래스는 완전한 문자열로 적는다.
// hovered / pressed / visited 색은 type(default, subtle)과 무관하게 같다.
const base =
  "inline-flex items-center cursor-pointer border border-transparent px-0.5 underline decoration-from-font " +
  "hover:text-link-hover active:text-link-pressed visited:text-link-visited " +
  "aria-disabled:pointer-events-none aria-disabled:text-text-disabled";

const variants: Record<ButtonLinkVariant, string> = {
  default: "text-link-default",
  subtle: "text-text-basic",
};

const sizes: Record<ButtonLinkSize, { link: string; icon: string }> = {
  large: {
    link: "gap-1 rounded-small text-body-large",
    icon: "inline-flex shrink-0 size-5 [&>svg]:size-full",
  },
  medium: {
    link: "gap-1 rounded-xsmall text-body-medium",
    icon: "inline-flex shrink-0 size-4.5 [&>svg]:size-full",
  },
  small: {
    link: "gap-0.5 rounded-xsmall text-body-small",
    icon: "inline-flex shrink-0 size-4 [&>svg]:size-full",
  },
};

export const ButtonLink = forwardRef<HTMLAnchorElement, ButtonLinkProps>(
  function ButtonLink(
    {
      children,
      variant = "default",
      size = "large",
      rightIcon,
      disabled = false,
      className,
      href,
      onClick,
      tabIndex,
      ...other
    },
    ref,
  ): React.JSX.Element {
    const style = sizes[size];
    // href가 없는 <a>는 링크 role을 잃으므로 비활성일 때 role="link"를 유지한다.
    // 비활성 상태는 소비자가 넘긴 tabIndex, onClick보다 우선한다.
    return (
      <a
        {...other}
        aria-disabled={disabled || undefined}
        className={[base, variants[variant], style.link, className]
          .filter(Boolean)
          .join(" ")}
        href={disabled ? undefined : href}
        onClick={disabled ? undefined : onClick}
        ref={ref}
        role={disabled ? "link" : other.role}
        tabIndex={disabled ? -1 : tabIndex}
      >
        {children}
        {rightIcon ? <span className={style.icon}>{rightIcon}</span> : null}
      </a>
    );
  },
);

ButtonLink.displayName = "ButtonLink";
