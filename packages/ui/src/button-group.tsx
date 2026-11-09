import { forwardRef } from "react";

export type ButtonGroupAlign = "horizontal" | "vertical";
/**
 * equal: 버튼들이 같은 크기로 나눠 갖는다 (Figma equal-duo, equal-trio).
 * split: 첫 버튼은 내용 크기, 나머지는 남은 폭을 채운다 (Figma split-duo).
 */
export type ButtonGroupType = "equal" | "split";

export interface ButtonGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  /** 여백, 정렬 같은 레이아웃용이다. 크기와 색은 props로 바꾼다. 클래스 충돌은 정리하지 않아 같은 속성은 덮어쓸 수 없다. */
  className?: string;
  align?: ButtonGroupAlign;
  type?: ButtonGroupType;
}

// Figma PDS_v2 Button__group의 레이아웃만 담당한다: 좌우 padding 16px, 버튼 사이 gap 8px.
// 내용(Button, ButtonIcon 등)과 순서는 사용하는 쪽이 정한다.
// Figma의 with icon / dismiss 조합은 이 컨테이너 안에 버튼을 직접 배치해서 만든다.
const base = "flex w-full gap-2 px-4";

const layouts: Record<ButtonGroupAlign, Record<ButtonGroupType, string>> = {
  horizontal: {
    equal: "flex-row [&>*]:min-w-0 [&>*]:flex-1",
    split: "flex-row [&>*:not(:first-child)]:flex-1",
  },
  vertical: {
    equal: "flex-col [&>*]:w-full",
    split: "flex-col [&>*]:w-full",
  },
};

export const ButtonGroup = forwardRef<HTMLDivElement, ButtonGroupProps>(
  function ButtonGroup(
    { children, align = "horizontal", type = "equal", className, ...other },
    ref,
  ): React.JSX.Element {
    return (
      <div
        className={[base, layouts[align][type], className]
          .filter(Boolean)
          .join(" ")}
        ref={ref}
        {...other}
      >
        {children}
      </div>
    );
  },
);

ButtonGroup.displayName = "ButtonGroup";
