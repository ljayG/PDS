import { forwardRef } from "react";
import { close } from "@acme/icons";

export type TagSize = "large" | "medium" | "small";

// 값은 Figma PDS_v2 Tag(11365:1692) 기준. 두 태그 모두 radius full, 글자 Regular, 선택 상태는 없다.
// 포커스는 Figma에 정의가 없어 브라우저 기본 포커스 링을 쓴다.

// tag__sorting(9227:58380): 최근 검색어, 적용한 필터처럼 지울 수 있는 태그.
// 기본은 흰 배경 + 1px 테두리, hover와 pressed는 테두리 없이 배경만 바뀐다(테두리는 투명으로 두어 크기를 유지한다).
// Figma 정의가 없어 정한 것:
// - 삭제 버튼이 없으면 오른쪽 여백을 왼쪽과 같게 한다(Figma는 x 자리를 뺀 좁은 오른쪽 여백만 있다).
// - small은 Figma 세로 padding(8px)이 높이(24px)보다 커서 세로 padding 없이 높이로 맞춘다.
// - x 아이콘은 에셋 대신 바텀시트 닫기 아이콘과 같은 모양을 쓴다. Figma x_small처럼 글리프가 박스의 약 45%가 되게 viewBox를 넓혔다.
const sortingBase =
  "inline-flex shrink-0 items-center gap-0.5 whitespace-nowrap rounded-full border " +
  "border-border-neutral-light bg-action-default text-text-basic transition-colors duration-200";

const sortingInteractive =
  "hover:border-transparent hover:bg-action-neutral-hover " +
  "active:border-transparent active:bg-action-neutral-pressed";

const sortingSizes: Record<
  TagSize,
  { box: string; withDelete: string; withoutDelete: string; icon: string }
> = {
  large: { box: "h-10 pl-4 text-label-medium", withDelete: "pr-2.5", withoutDelete: "pr-4", icon: "size-4.5" },
  medium: { box: "h-8 pl-3 text-label-small", withDelete: "pr-2", withoutDelete: "pr-3", icon: "size-4" },
  small: { box: "h-6 pl-2 text-label-xsmall", withDelete: "pr-1", withoutDelete: "pr-2", icon: "size-3.5" },
};

// 삭제(x)는 칸(18/16/14) 안에 close를 2/3 크기로 그린다. Icon은 viewBox 여백을 바꿀 수 없어 여기서 직접 그린다.
// Figma의 작은 x 아이콘(icon/x_small, x_medium)을 확보하면 그것으로 바꾼다.
const deletePaths = close[24]?.paths ?? [];

function DeleteIcon({ className }: { className: string }): React.JSX.Element {
  return (
    <svg aria-hidden="true" className={className} fill="none" viewBox="-6 -6 36 36">
      {deletePaths.map((path) => (
        <path
          clipRule={path.evenodd ? "evenodd" : undefined}
          d={path.d}
          fill="currentColor"
          fillRule={path.evenodd ? "evenodd" : undefined}
          key={path.d}
        />
      ))}
    </svg>
  );
}

export interface TagSortingProps {
  /** 태그 글자. 삭제 버튼의 접근 가능한 이름(예: "환율 삭제")에도 쓰인다. */
  children: string;
  size?: TagSize;
  /** 태그 글자를 눌렀을 때(예: 다시 검색). 주면 글자가 버튼이 되고, 생략하면 글자만 표시한다. */
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  /** 오른쪽 x를 눌렀을 때. 주면 x 버튼이 표시된다(Figma `Delete`). */
  onDelete?: React.MouseEventHandler<HTMLButtonElement>;
  /** 여백, 정렬 같은 레이아웃용이다. 크기와 색은 props로 바꾼다. */
  className?: string;
}

/**
 * 지울 수 있는 태그(Figma tag__sorting). 글자와 x는 각각 따로 눌리는 버튼이다.
 * 둘 다 없으면 표시만 하는 태그가 되며 hover 효과도 없다.
 */
export function TagSorting({
  children,
  size = "large",
  onClick,
  onDelete,
  className,
}: TagSortingProps): React.JSX.Element {
  const style = sortingSizes[size];
  const interactive = Boolean(onClick || onDelete);
  return (
    <span
      className={[
        sortingBase,
        style.box,
        onDelete ? style.withDelete : style.withoutDelete,
        interactive ? sortingInteractive : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {onClick ? (
        <button className="cursor-pointer" onClick={onClick} type="button">
          {children}
        </button>
      ) : (
        <span>{children}</span>
      )}
      {onDelete ? (
        <button
          aria-label={`${children} 삭제`}
          className="inline-flex shrink-0 cursor-pointer text-icon-gray-light"
          onClick={onDelete}
          type="button"
        >
          <DeleteIcon className={style.icon} />
        </button>
      ) : null}
    </span>
  );
}

// tag__button(9227:68629): 추천 키워드. 누르면 검색이나 이동을 한다.
// 기본은 연보라 배경, hover는 흰 배경(Figma primary-on-hover) + 밑줄, pressed는 진한 연보라 + 밑줄.
// Figma hover, pressed 글자는 body 스타일이지만 크기, 행간이 label과 같아 밑줄만 더한다.
const buttonBase =
  "inline-flex shrink-0 cursor-pointer items-center whitespace-nowrap rounded-full " +
  "bg-action-primary-on text-text-basic transition-colors duration-200 " +
  "hover:bg-action-primary-on-hover hover:underline " +
  "active:bg-action-primary-pressed active:underline";

const buttonSizes: Record<TagSize, string> = {
  large: "h-10 px-3 text-label-medium",
  medium: "h-8 px-2.5 text-label-small",
  small: "h-6 px-2 text-label-xsmall",
};

export interface TagButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  /** 여백, 정렬 같은 레이아웃용이다. 크기와 색은 props로 바꾼다. 클래스 충돌은 정리하지 않아 같은 속성은 덮어쓸 수 없다. */
  className?: string;
  size?: TagSize;
}

/** 추천 키워드 태그(Figma tag__button). 선택 상태가 없는 버튼이다. */
export const TagButton = forwardRef<HTMLButtonElement, TagButtonProps>(function TagButton(
  { children, className, size = "large", ...other },
  ref,
): React.JSX.Element {
  return (
    <button
      className={[buttonBase, buttonSizes[size], className].filter(Boolean).join(" ")}
      ref={ref}
      type="button"
      {...other}
    >
      {children}
    </button>
  );
});

TagButton.displayName = "TagButton";
