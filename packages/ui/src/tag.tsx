import { forwardRef } from "react";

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

// 경로는 sheet-layout의 CloseIcon과 같다(내부 조각이라 공유하지 않고 옮겨 적음).
function DeleteIcon({ className }: { className: string }): React.JSX.Element {
  return (
    <svg aria-hidden="true" className={className} fill="none" viewBox="-6 -6 36 36">
      <path
        clipRule="evenodd"
        d="M18.6304 4.23482C18.9428 3.92239 19.4493 3.92238 19.7618 4.23479C20.0742 4.5472 20.0742 5.05373 19.7618 5.36616L13.1294 11.999L19.7657 18.6357C20.0781 18.9481 20.0781 19.4546 19.7657 19.767C19.4532 20.0795 18.9467 20.0794 18.6343 19.767L11.998 13.1304L5.3618 19.767C5.04939 20.0794 4.54285 20.0795 4.23042 19.767C3.918 19.4546 3.91798 18.9481 4.23039 18.6357L10.8667 11.999L4.2343 5.36616C3.92189 5.05373 3.9219 4.5472 4.23433 4.23479C4.54676 3.92238 5.05329 3.92239 5.3657 4.23482L11.998 10.8676L18.6304 4.23482Z"
        fill="currentColor"
        fillRule="evenodd"
      />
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
