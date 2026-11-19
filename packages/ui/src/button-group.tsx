import { forwardRef } from "react";

export type ButtonGroupAlign = "horizontal" | "vertical";
/**
 * equal: 버튼들이 같은 크기로 나눠 갖는다 (Figma equal-duo, equal-trio).
 * split: 첫 요소는 내용 크기, 나머지는 남은 폭을 채운다 (Figma split-duo, with icon).
 * dismiss: 다시 보지 않기 같은 닫기 선택과 버튼을 함께 둔다 (Figma dismiss).
 *   가로는 첫 요소(체크박스)가 왼쪽, 뒤의 버튼들은 내용 크기로 오른쪽에 붙는다.
 *   세로는 첫 요소(버튼)가 전체 폭이고 뒤의 요소(텍스트 버튼)는 가운데에 내용 크기로 둔다.
 */
export type ButtonGroupType = "equal" | "split" | "dismiss";

export interface ButtonGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  /** 여백, 정렬 같은 레이아웃용이다. 크기와 색은 props로 바꾼다. 클래스 충돌은 정리하지 않아 같은 속성은 덮어쓸 수 없다. */
  className?: string;
  align?: ButtonGroupAlign;
  type?: ButtonGroupType;
}

// Figma PDS_v2_이종원작업 Button__group(button__group 9070:140950)의 레이아웃만 담당한다: 좌우 padding 16px, 버튼 사이 gap 8px.
// 내용(Button, ButtonIcon, Checkbox, ButtonText 등), 크기, 순서는 사용하는 쪽이 정한다.
// - with icon(9098:86078)은 split에 ButtonIcon(large 48)과 Button(medium 48)을 넣어 만든다.
// - dismiss 가로(11028:49299): 체크박스와 버튼 묶음 사이 16, 버튼 사이 8, 세로 가운데 정렬. 버튼은 medium(48).
//   자식을 감싸지 않고 쓰도록, 첫 요소 오른쪽에 8을 더해 16을 만든다. 버튼은 auto 마진으로 오른쪽에 민다
//   (체크박스 라벨을 늘리면 문구 옆 빈 곳을 눌러도 체크가 바뀐다).
// - dismiss 세로(11169:75393): 요소 사이 16, 가운데 정렬. 첫 버튼은 전체 폭, 텍스트 버튼은 내용 폭.
// Figma 샘플의 화면 하단 고정 여백(위 40, 아래 24)은 컴포넌트 값이 아니라 배치 예시라 넣지 않았다(className으로 준다).
const base = "flex w-full px-4";

const layouts: Record<ButtonGroupAlign, Record<ButtonGroupType, string>> = {
  horizontal: {
    equal: "flex-row gap-2 [&>*]:min-w-0 [&>*]:flex-1",
    split: "flex-row gap-2 [&>*:not(:first-child)]:flex-1",
    dismiss:
      "flex-row items-center gap-2 [&>*:first-child]:mr-2 [&>*:first-child]:min-w-0 " +
      "[&>*:not(:first-child)]:shrink-0 [&>*:nth-child(2)]:ml-auto",
  },
  vertical: {
    equal: "flex-col gap-2 [&>*]:w-full",
    split: "flex-col gap-2 [&>*]:w-full",
    dismiss: "flex-col items-center gap-4 [&>*:first-child]:w-full",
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
