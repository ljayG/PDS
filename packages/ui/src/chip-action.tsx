import { forwardRef } from "react";

export type ChipActionSize = "medium" | "small";

export interface ChipActionProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  /** 여백, 정렬 같은 레이아웃용이다(예: 균등 분할은 `flex-1`). 크기와 색은 props로 바꾼다. 클래스 충돌은 정리하지 않아 같은 속성은 덮어쓸 수 없다. */
  className?: string;
  size?: ChipActionSize;
}

// 값은 Figma PDS_v2 chip__action(9039:146121) 기준. 누르면 바로 동작하는 보조 버튼(예: 금액 입력 아래 "전액", "1만 원").
// 폭은 글자에 맞춘다(hug). 여러 개를 균등하게 나누려면 className으로 flex-1을 준다.
const base =
  "inline-flex items-center justify-center whitespace-nowrap cursor-pointer border " +
  "border-border-neutral-light bg-transparent text-text-basic transition-colors duration-200 " +
  "enabled:hover:bg-action-neutral-hover enabled:active:bg-action-neutral-pressed " +
  "disabled:cursor-not-allowed disabled:text-text-disabled";

const sizes: Record<ChipActionSize, string> = {
  medium: "h-10 rounded-medium px-3 text-label-medium",
  small: "h-8 rounded-small px-2.5 text-label-small",
};

export const ChipAction = forwardRef<HTMLButtonElement, ChipActionProps>(
  function ChipAction(
    { children, className, size = "medium", ...other },
    ref,
  ): React.JSX.Element {
    return (
      <button
        className={[base, sizes[size], className].filter(Boolean).join(" ")}
        ref={ref}
        type="button"
        {...other}
      >
        {children}
      </button>
    );
  },
);

ChipAction.displayName = "ChipAction";
