"use client";

import { createContext, useContext } from "react";

export type TableHeaderType = "primary" | "secondary" | "tertiary";
export type TableSize = "medium" | "small";
export type TableAlign = "left" | "center" | "right";
/** 정렬 상태. none은 정렬할 수 있지만 지금은 정렬되지 않은 열이다. */
export type TableSort = "none" | "ascending" | "descending";

interface TableContextValue {
  headerType: TableHeaderType;
  size: TableSize;
  bordered: boolean;
}

const TableContext = createContext<TableContextValue>({
  headerType: "primary",
  size: "medium",
  bordered: false,
});

// 헤더 셀이 thead 안인지(열 제목) tbody 안인지(행 제목) 알아 scope를 정한다.
const SectionContext = createContext<"head" | "body">("body");

export interface TableProps {
  /** thead, tbody. */
  children: React.ReactNode;
  /** 표 제목(caption). 스크린리더가 표 이름으로 읽고, 가로 스크롤 영역의 이름도 된다. Figma에 보이는 제목이 없어 화면에는 숨긴다. */
  caption: string;
  /** 헤더 셀 모양(Figma table__th Type). */
  headerType?: TableHeaderType;
  /** 본문 셀 크기(Figma table__td Size). */
  size?: TableSize;
  /** 바깥 테두리와 행 제목(tbody의 th) 오른쪽 선. */
  bordered?: boolean;
  /** 여백, 너비 같은 레이아웃용이다. 가로 스크롤 영역(감싸는 div)에 붙는다. */
  className?: string;
}

// 값은 Figma PDS_v2 Table(11389:88394) 기준. Figma는 셀(table__th, table__td)만 있어 표 구조는 HTML 표 그대로 만든다.
// 표가 넓으면 감싸는 영역이 가로로 스크롤된다. 키보드로도 스크롤하도록 영역에 포커스를 주고 caption으로 이름을 붙인다.
// 테두리는 border-collapse 대신 border-separate(간격 0)로 하고 선을 셀마다 그린다(아래선, 행 제목 오른쪽선).
// 행(tr)이나 n번째 셀 선택자로 선을 그리지 않으므로 colspan, rowspan이 있어도, 첫 열을 고정해도 선이 끊기지 않는다.
const outerBorder: Record<TableHeaderType, string> = {
  primary: "border-x border-t border-border-secondary-light",
  secondary: "border-x border-t border-border-neutral-light",
  // tertiary는 헤더 셀의 검정 위선이 표 위 선이 되므로 바깥 위선을 따로 두지 않는다.
  tertiary: "border-x border-border-neutral-light",
};

/** 데이터를 행과 열로 비교해 보여 주는 표(Figma Table). 모바일에서는 열이 많지 않게 쓴다. */
export function Table({
  children,
  caption,
  headerType = "primary",
  size = "medium",
  bordered = false,
  className,
}: TableProps): React.JSX.Element {
  return (
    <TableContext.Provider value={{ headerType, size, bordered }}>
      <div
        // 표 이름(caption)과 같은 문구가 두 번 읽히지 않게 영역 이름을 따로 붙인다.
        aria-label={`${caption} 스크롤 영역`}
        className={[
          "overflow-x-auto",
          bordered ? outerBorder[headerType] : "",
          className,
        ]
          .filter(Boolean)
          .join(" ")}
        role="region"
        // 넘칠 때 키보드로 스크롤할 수 있게 한다(스크롤 영역 접근성).
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 위 설명 참고
        tabIndex={0}
      >
        <table className="w-full border-separate border-spacing-0">
          <caption className="sr-only">{caption}</caption>
          {children}
        </table>
      </div>
    </TableContext.Provider>
  );
}

export function TableHead({
  children,
}: {
  children: React.ReactNode;
}): React.JSX.Element {
  return (
    <SectionContext.Provider value="head">
      <thead>{children}</thead>
    </SectionContext.Provider>
  );
}

export function TableBody({
  children,
}: {
  children: React.ReactNode;
}): React.JSX.Element {
  return (
    <SectionContext.Provider value="body">
      <tbody>{children}</tbody>
    </SectionContext.Provider>
  );
}

export function TableRow({
  children,
}: {
  children: React.ReactNode;
}): React.JSX.Element {
  return <tr>{children}</tr>;
}

const alignClass: Record<TableAlign, string> = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
};

const alignJustify: Record<TableAlign, string> = {
  left: "justify-start",
  center: "justify-center",
  right: "justify-end",
};

// th: 위아래 8, 좌우 12, 최소 폭 80, 글자 행간 1.5. Figma 높이 40은 아래선을 포함하므로 아래 여백을 7로 줄인다
// (tertiary는 위선도 있어 위 여백도 7).
// primary는 보라 배경과 보라 아래선, secondary는 회색 배경과 회색 아래선, tertiary는 배경 없이 위아래 검정 선.
const headerTypes: Record<
  TableHeaderType,
  { cell: string; divider: string; icon: string }
> = {
  primary: {
    cell: "bg-surface-secondary-subtler border-b border-border-secondary-light text-body-medium text-text-secondary",
    divider: "border-r border-r-border-secondary-light",
    icon: "size-4",
  },
  secondary: {
    cell: "bg-surface-neutral-subtler border-b border-border-neutral-light text-label-small text-text-subtle",
    divider: "border-r border-r-border-neutral-light",
    icon: "size-3.5",
  },
  tertiary: {
    cell: "border-b border-border-neutral-darker text-label-small text-text-subtle",
    divider: "border-r border-r-border-neutral-light",
    icon: "size-3.5",
  },
};

// 오른쪽 선은 셀의 다른 테두리 색과 겹치지 않게 오른쪽 색만 정한다(border-r-*).
// 고정 셀은 가로 스크롤할 때 왼쪽에 남는다. 뒤 셀이 비쳐 보이지 않게 배경이 있어야 하고(모든 셀에 배경이 있다),
// 스크롤된 내용과 구분되도록 오른쪽 선을 둔다.
const stickyClass = "sticky left-0 z-10";

// Figma 정의가 없어 정한 것: 정렬 아이콘은 에셋을 받지 않아 위아래 화살표를 직접 그렸고,
// 정렬된 방향만 보라(icon-primary), 나머지는 회색(icon-gray-light)이다.
function SortIcon({
  sort,
  className,
}: {
  sort: TableSort;
  className: string;
}): React.JSX.Element {
  const up =
    sort === "ascending" ? "text-icon-primary" : "text-icon-gray-light";
  const down =
    sort === "descending" ? "text-icon-primary" : "text-icon-gray-light";
  return (
    <svg
      aria-hidden="true"
      className={`shrink-0 ${className}`}
      fill="none"
      viewBox="0 0 16 16"
    >
      <path className={up} d="M8 2.5 11.5 6.5H4.5L8 2.5Z" fill="currentColor" />
      <path
        className={down}
        d="M8 13.5 4.5 9.5H11.5L8 13.5Z"
        fill="currentColor"
      />
    </svg>
  );
}

export interface TableHeaderCellProps
  extends Omit<React.ThHTMLAttributes<HTMLTableCellElement>, "align"> {
  children: React.ReactNode;
  /** 기본 center(Figma 샘플 기준). */
  align?: TableAlign;
  /** 글자 뒤 아이콘(예: 필터). 장식으로 처리한다. */
  icon?: React.ReactNode;
  /** 정렬 상태(thead 안에서만). 주면 aria-sort로 알리고, `onSort`도 주면 헤더가 정렬 버튼이 된다. */
  sort?: TableSort;
  onSort?: () => void;
  /** 가로 스크롤할 때 왼쪽에 고정한다. 첫 열의 셀마다 준다(rowspan으로 묶인 행은 그 셀 하나에만). */
  sticky?: boolean;
  /** 오른쪽 선. bordered 표의 행 제목(tbody th)에는 자동으로 붙고, 그 위 열 제목처럼 따로 필요한 곳에 준다. */
  divider?: boolean;
  /** 여백, 너비 같은 레이아웃용이다(예: w-60). */
  className?: string;
}

// 여러 열이나 행을 묶는 제목은 colgroup, rowgroup이다.
function defaultScope(
  section: "head" | "body",
  colSpan: number | undefined,
  rowSpan: number | undefined,
): React.ThHTMLAttributes<HTMLTableCellElement>["scope"] {
  if (section === "head")
    return colSpan !== undefined && colSpan > 1 ? "colgroup" : "col";
  return rowSpan !== undefined && rowSpan > 1 ? "rowgroup" : "row";
}

/** 제목 셀(th). thead 안이면 열 제목(scope=col), tbody 안이면 행 제목(scope=row)이다. */
export function TableHeaderCell({
  children,
  align = "center",
  icon,
  sort,
  onSort,
  sticky = false,
  divider = false,
  scope,
  className,
  ...other
}: TableHeaderCellProps): React.JSX.Element {
  const { headerType, bordered } = useContext(TableContext);
  const section = useContext(SectionContext);
  const style = headerTypes[headerType];
  // 정렬은 열 제목(thead)에서만 쓴다. sort만 주면 정렬 상태만 알리고(이미 정렬된 표), onSort까지 주면 버튼이 된다.
  const sorted = section === "head" && sort !== undefined;
  const sortable = sorted && onSort !== undefined;

  const content = (
    <>
      {children}
      {icon ? (
        <span
          aria-hidden="true"
          className={`inline-flex shrink-0 ${style.icon} [&>svg]:size-full`}
        >
          {icon}
        </span>
      ) : null}
      {sorted ? <SortIcon className={style.icon} sort={sort} /> : null}
    </>
  );

  return (
    <th
      aria-sort={sorted && sort !== "none" ? sort : undefined}
      className={[
        // 한글 제목이 글자 단위로 끊기지 않게 단어 단위로 줄바꿈한다(break-keep).
        "min-w-20 break-keep px-3 pb-1.75 align-middle font-semibold",
        alignClass[align],
        style.cell,
        headerType === "tertiary" && section === "head"
          ? "border-t pt-1.75"
          : "pt-2",
        (bordered && section === "body") || sticky || divider
          ? style.divider
          : "",
        // tertiary는 배경이 없어 고정할 때만 흰 배경을 깐다(뒤 셀이 비치지 않게).
        sticky ? stickyClass : "",
        sticky && headerType === "tertiary" ? "bg-surface-elevated-01" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      scope={scope ?? defaultScope(section, other.colSpan, other.rowSpan)}
      {...other}
    >
      {sortable ? (
        <button
          className={`inline-flex w-full cursor-pointer items-center gap-1 ${alignJustify[align]}`}
          onClick={onSort}
          type="button"
        >
          {content}
        </button>
      ) : (
        <span className="inline-flex items-center gap-1">{content}</span>
      )}
    </th>
  );
}

// td: 사방 12, 최소 폭 80, 흰 배경, 아래 회색 선. Figma 높이 48은 아래선을 포함하므로 아래 여백을 11로 줄인다.
// medium은 16px text-subtle, small은 15px text-basic(Figma 그대로 색이 다르다). 보조 문구는 13px 보라.
const cellSizes: Record<TableSize, string> = {
  medium: "text-label-medium text-text-subtle",
  small: "text-label-small text-text-basic",
};

export interface TableCellProps
  extends Omit<React.TdHTMLAttributes<HTMLTableCellElement>, "align"> {
  children: React.ReactNode;
  /** 기본 left. 숫자는 right. */
  align?: TableAlign;
  /** 아래 보조 문구(13px, 보라). */
  sub?: React.ReactNode;
  /** 가로 스크롤할 때 왼쪽에 고정한다. */
  sticky?: boolean;
  /** 여백, 너비 같은 레이아웃용이다. */
  className?: string;
}

/** 데이터 셀(td). */
export function TableCell({
  children,
  align = "left",
  sub,
  sticky = false,
  className,
  ...other
}: TableCellProps): React.JSX.Element {
  const { size, headerType } = useContext(TableContext);
  return (
    <td
      className={[
        "min-w-20 break-keep border-b border-divider-neutral-light bg-surface-elevated-02 px-3 pt-3 pb-2.75 align-middle",
        alignClass[align],
        cellSizes[size],
        sticky ? `${stickyClass} ${headerTypes[headerType].divider}` : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...other}
    >
      {children}
      {sub ? (
        <span className="block text-label-xsmall text-text-primary">{sub}</span>
      ) : null}
    </td>
  );
}
