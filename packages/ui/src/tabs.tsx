"use client";

import {
  createContext,
  useContext,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { arrowRight } from "@acme/icons";
import { ButtonIcon } from "./button-icon";
import { useDragScroll } from "./drag-scroll";
import { Icon } from "./icon";
import { stickyClass } from "./sticky";
import type { StickyProps } from "./sticky";

export type TabsType = "primary" | "secondary";
/** scroll: 탭이 글자 폭, 넘치면 가로 스크롤. fill: 탭이 폭을 똑같이 나눈다. */
export type TabsLayout = "scroll" | "fill";

interface TabsContextValue {
  type: TabsType;
  layout: TabsLayout;
  selected: string;
  select: (value: string) => void;
  baseId: string;
}

const TabsContext = createContext<TabsContextValue | null>(null);

function useTabs(): TabsContextValue {
  const context = useContext(TabsContext);
  if (!context) throw new Error("TabList, Tab, TabPanel은 Tabs 안에서 써야 한다.");
  return context;
}

// value에 공백, 한글 같은 글자가 있어도 id(aria-controls, aria-labelledby)로 쓸 수 있게 바꾼다.
// 영문, 숫자, - 밖의 글자는 `_코드_`로 바꿔 서로 다른 value가 같은 id가 되지 않게 한다(예: 홈 -> _d648_).
const idPart = (value: string): string =>
  value.replace(/[^a-zA-Z0-9-]/g, (char) => `_${char.charCodeAt(0).toString(16)}_`);

interface TabsBaseProps {
  /** TabList와 TabPanel들. */
  children: React.ReactNode;
  type?: TabsType;
  layout?: TabsLayout;
  /** 여백, 너비 같은 레이아웃용이다. */
  className?: string;
}

/**
 * 같은 화면 안에서 콘텐츠 영역을 바꾸는 탭(Figma tab). 페이지 이동이 아니다.
 * `Tabs` 안에 탭 줄 `TabList`(그 안에 `Tab`)와 탭마다 `TabPanel`을 둔다. `Tab`과 `TabPanel`은 value로 짝을 짓는다.
 * 페이지를 이동하는 탭 모양 내비게이션은 `TabNav`와 `TabLink`를 쓴다.
 */
export type TabsProps = TabsBaseProps &
  (
    | {
        /** 선택된 탭의 value(제어). */
        value: string;
        onChange: (value: string) => void;
        defaultValue?: never;
      }
    | {
        /** 처음 선택할 탭의 value(비제어). */
        defaultValue: string;
        value?: never;
        onChange?: (value: string) => void;
      }
  );

export function Tabs(props: TabsProps): React.JSX.Element {
  const { children, type = "primary", layout = "scroll", className } = props;
  const [inner, setInner] = useState(props.defaultValue ?? "");
  const selected = props.value ?? inner;
  const baseId = useId();

  const select = (value: string): void => {
    if (value === selected) return;
    if (props.value === undefined) setInner(value);
    props.onChange?.(value);
  };

  return (
    <TabsContext.Provider value={{ type, layout, selected, select, baseId }}>
      <div className={className}>{children}</div>
    </TabsContext.Provider>
  );
}

// 값은 Figma PDS_v2 Tab(tab 5163:4331, tab__atomic 5163:22690) 기준. 탭 사이 4, 최소 폭 48, 글자 SemiBold.
// primary: 높이 48, 좌우 8, 글자 20px. 선택은 글자 text-basic + 아래 3px 선(border-neutral-darker).
// secondary: 높이 40, 좌우 12, 글자 16px, pill. 선택은 action-neutral-active 배경 + text-bolder-inverse 글자.
// 선택 안 됨은 text-subtler. hover, pressed는 action-neutral-hover/pressed 배경 + text-subtle 글자.
// fill(Figma 샘플 Primary block 11359:87160): 탭이 폭을 똑같이 나누고 primary도 글자 16px.
// 넘칠 때 좌우 끝의 그라디언트(24px) + 원형 버튼은 Figma swiper(TagList와 같은 모양).
// Figma 정의가 없어 정한 것:
// - 아래 3px 선은 primary 탭 모두에 투명하게 두어 높이 48 안에 넣는다(선택이 바뀌어도 글자가 움직이지 않는다).
//   선택 표시는 탭 줄의 선 하나가 선택된 탭 아래로 200ms 동안 옮겨 간다(줄임 모션 설정이면 바로 옮긴다).
//   선 위치를 재기 전(SSR 첫 화면 등)에는 선택된 탭이 자기 border로 선을 보인다.
//   TabNav는 페이지 이동으로 탭 줄이 새로 그려지면 옮겨 가지 않고 새 자리에 바로 그려진다.
// - hover, pressed 배경은 선택 안 된 탭에만 준다(Figma 상태가 선택과 따로 정의돼 있다).
// - 스크롤 버튼은 넘칠 때 그쪽 끝에만 보이고, 누르면 보이는 폭의 80%만큼 넘긴다. 키보드는 탭을 옮기면
//   포커스한 탭이 보이게 스크롤되므로, 버튼은 마우스용으로 두고 포커스와 스크린리더에서 뺀다.
// - 버튼이 보이면 scroll-padding(64px)을 두고, 탭에 포커스가 오면 그 안으로 스크롤해 버튼에 가리지 않게 한다.
// - 넘치는 탭 줄은 터치, 트랙패드는 기본 스크롤로, 마우스는 끌어서 넘긴다(TagList와 같다).
//   4px 넘게 끌었으면 손을 뗄 때의 클릭(탭 선택, 링크 이동)은 무시한다.
// - 키보드는 가이드대로 화살표(처음, 끝은 Home, End)로 옮기고 Enter, Space로 선택한다(수동 선택).
// - 콘텐츠 영역을 밀어 탭을 바꾸는 스와이프는 넣지 않았다(가이드의 선택 사항).
// - disabled, 아이콘 탭, secondary 아래 구분선은 Figma에 정의가 없어 만들지 않았다.
// - TabNav, TabLink는 Figma 정의 밖이다(가이드의 탭은 페이지 안 전환). 모양만 같은 페이지 이동 내비게이션으로,
//   nav 안의 링크로 만들고 현재 페이지는 aria-current로 알린다. 링크라 화살표 이동 없이 Tab 키로 옮긴다.
// - sticky(Figma 정의 없음): 탭 줄이 스크롤로 위에 닿으면 stickyTop(px) 위치에 고정된다. 뒤 콘텐츠가 비치지 않게
//   배경(surface-elevated-01)만 깔고 그림자, 구분선은 넣지 않는다. 부모 안에서만 고정되므로 TabList는 Tabs(패널 포함)가
//   보이는 동안, TabNav는 TabNav의 부모가 보이는 동안 고정된다.
//   className의 여백(예: pb-4)도 배경 안에 들어가 고정된 채 유지된다. 스크롤 버튼은 여백과 관계없이 탭 줄 높이에 맞는다.
const tabBase =
  "flex cursor-pointer items-center justify-center whitespace-nowrap font-semibold";

const tabLayouts: Record<TabsLayout, string> = {
  scroll: "min-w-12 shrink-0",
  fill: "min-w-0 flex-1",
};

const tabTypes: Record<
  TabsType,
  { base: string; selected: string; unselected: string }
> = {
  primary: {
    base: "h-12 border-b-3 px-2",
    // 선택된 탭의 선 색은 tabClasses에서 정한다(움직이는 선을 그리는 동안은 투명).
    selected: "text-text-basic",
    unselected:
      "border-transparent text-text-subtler hover:bg-action-neutral-hover hover:text-text-subtle " +
      "active:bg-action-neutral-pressed active:text-text-subtle",
  },
  secondary: {
    base: "h-10 rounded-full px-3 text-label-medium",
    selected: "bg-action-neutral-active text-text-bolder-inverse",
    unselected:
      "text-text-subtler hover:bg-action-neutral-hover hover:text-text-subtle " +
      "active:bg-action-neutral-pressed active:text-text-subtle",
  },
};

// primary 글자 크기만 layout에 따라 다르다. secondary는 base의 16px.
const primaryText: Record<TabsLayout, string> = {
  scroll: "text-heading-small",
  fill: "text-label-medium",
};

// TabRow가 선택된 탭 아래 움직이는 선을 그리고 있으면 true. 그동안 탭 자신의 선은 투명하게 둔다.
const LineContext = createContext(false);

// Tab과 TabLink가 같이 쓰는 탭 모양.
function tabClasses(
  type: TabsType,
  layout: TabsLayout,
  selected: boolean,
  lineDrawn: boolean,
  className: string | undefined,
): string {
  const style = tabTypes[type];
  const lineColor = lineDrawn ? "border-transparent" : "border-border-neutral-darker";
  return [
    tabBase,
    style.base,
    type === "primary" ? primaryText[layout] : "",
    tabLayouts[layout],
    selected ? style.selected : style.unselected,
    type === "primary" && selected ? lineColor : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");
}

export interface TabListProps extends StickyProps {
  /** Tab들. */
  children: React.ReactNode;
  /** 탭 묶음의 이름. 화면에 제목이 있으면 대신 aria-labelledby를 쓴다. */
  "aria-label"?: string;
  "aria-labelledby"?: string;
  /** 여백 같은 레이아웃용이다. */
  className?: string;
}

/** 탭 줄. 화살표 키로 탭 사이를 옮긴다. scroll에서 넘치면 끝에 스크롤 버튼이 보인다. */
export function TabList({
  children,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
  sticky = false,
  stickyTop = 0,
  className,
}: TabListProps): React.JSX.Element {
  const { type, layout, selected } = useTabs();

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>): void => {
    const tabs = Array.from(
      event.currentTarget.querySelectorAll<HTMLElement>('[role="tab"]'),
    );
    const current = tabs.indexOf(event.target as HTMLElement);
    if (current < 0) return;
    const last = tabs.length - 1;
    const next = {
      ArrowRight: current === last ? 0 : current + 1,
      ArrowLeft: current === 0 ? last : current - 1,
      Home: 0,
      End: last,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    tabs[next]?.focus();
  };

  return (
    <TabRow
      className={className}
      layout={layout}
      // 포커스는 안의 탭이 받고, 키 입력은 탭에서 올라온 것을 탭 줄에서 처리한다.
      listProps={{
        role: "tablist",
        "aria-label": ariaLabel,
        "aria-labelledby": ariaLabelledby,
        onKeyDown: handleKeyDown,
      }}
      selected={selected}
      stickyTop={sticky ? stickyTop : undefined}
      type={type}
    >
      {children}
    </TabRow>
  );
}

interface TabNavContextValue {
  type: TabsType;
  layout: TabsLayout;
}

const TabNavContext = createContext<TabNavContextValue | null>(null);

export interface TabNavProps extends StickyProps {
  /** TabLink들. */
  children: React.ReactNode;
  type?: TabsType;
  layout?: TabsLayout;
  /** 내비게이션의 이름(예: "계좌 메뉴"). 화면에 제목이 있으면 대신 aria-labelledby를 쓴다. */
  "aria-label"?: string;
  "aria-labelledby"?: string;
  /** 여백, 너비 같은 레이아웃용이다. */
  className?: string;
}

/**
 * 탭 모양의 페이지 이동 내비게이션. 모양과 스크롤 동작은 탭과 같고, 누르면 링크로 이동한다.
 * 같은 화면 안에서 콘텐츠만 바꾸려면 `Tabs`를 쓴다.
 */
export function TabNav({
  children,
  type = "primary",
  layout = "scroll",
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
  sticky = false,
  stickyTop = 0,
  className,
}: TabNavProps): React.JSX.Element {
  return (
    <TabNavContext.Provider value={{ type, layout }}>
      <nav
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
        className={[sticky ? stickyClass : "", className].filter(Boolean).join(" ")}
        style={sticky ? { top: stickyTop } : undefined}
      >
        <TabRow layout={layout} type={type}>
          {children}
        </TabRow>
      </nav>
    </TabNavContext.Provider>
  );
}

// 탭 줄 공통: 넘침 측정, 스크롤 버튼, 마우스 끌기, 포커스한 탭 보이기, primary의 움직이는 선. TabList와 TabNav가 쓴다.
function TabRow({
  type,
  layout,
  selected,
  stickyTop,
  className,
  listProps,
  children,
}: {
  type: TabsType;
  layout: TabsLayout;
  // Tab은 선택을 context에서 읽어 children이 그대로일 수 있다. 선택이 바뀌면 다시 재도록 받는다.
  selected?: string;
  // 주면 줄을 이 위치(px)에 sticky로 고정한다.
  stickyTop?: number;
  className?: string;
  // 줄 안의 핸들러(포커스, 끌기, 스크롤)와 겹치지 않는 것만 받는다.
  listProps?: Pick<
    React.HTMLAttributes<HTMLDivElement>,
    "role" | "aria-label" | "aria-labelledby" | "onKeyDown"
  >;
  children: React.ReactNode;
}): React.JSX.Element {
  const listRef = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: false, end: false });
  const scrollable = layout === "scroll";
  const hasLine = type === "primary";
  // 선은 잰 값이 생길 때 처음 마운트되므로 처음에는 전환 없이 그 자리에 그려진다.
  // 재기 전(SSR 첫 화면 등)에는 선택된 탭이 자기 border로 선을 보인다.
  const [line, setLine] = useState<{ left: number; width: number } | null>(null);

  // 선택된 탭 아래 선의 위치. secondary가 되면 null로 지운다.
  const measureLine = (list: HTMLDivElement): void => {
    const tab = hasLine
      ? list.querySelector<HTMLElement>('[aria-selected="true"], [aria-current="page"]')
      : null;
    const next = tab ? { left: tab.offsetLeft, width: tab.offsetWidth } : null;
    setLine((prev) =>
      prev?.left === next?.left && prev?.width === next?.width ? prev : next,
    );
  };

  // 앞뒤로 더 넘길 내용이 있는지 잰다. 소수점 오차 때문에 1px 여유를 둔다.
  // 선도 scrollWidth에 들어가므로, 선이 옮겨진 뒤(line이 바뀐 렌더)에 다시 잰다.
  const measureEdges = (): void => {
    const list = listRef.current;
    if (!list || !scrollable) return;
    const max = list.scrollWidth - list.clientWidth;
    const start = list.scrollLeft > 1;
    const end = list.scrollLeft < max - 1;
    setEdges((prev) =>
      prev.start === start && prev.end === end ? prev : { start, end },
    );
  };

  const measure = (): void => {
    const list = listRef.current;
    if (!list) return;
    measureLine(list);
    measureEdges();
  };
  const measureRef = useRef(measure);
  measureRef.current = measure;

  // 탭이나 선택이 바뀌면 다시 잰다.
  useLayoutEffect(() => {
    measureRef.current();
  }, [children, selected, scrollable, hasLine, line]);

  // 줄이나 탭의 폭이 바뀌면 다시 잰다. 앞쪽 탭 폭만 바뀌어도(폰트 로드 등) 선 위치가 밀리므로 탭도 모두 지켜본다.
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list || !(scrollable || hasLine)) return;
    const observer = new ResizeObserver(() => {
      measureRef.current();
    });
    observer.observe(list);
    list.querySelectorAll('[role="tab"], a').forEach((tab) => {
      observer.observe(tab);
    });
    return () => {
      observer.disconnect();
    };
  }, [children, scrollable, hasLine]);

  const scrollBy = (direction: 1 | -1): void => {
    const list = listRef.current;
    if (!list) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    list.scrollBy({
      left: direction * list.clientWidth * 0.8,
      behavior: reduce ? "auto" : "smooth",
    });
  };

  // 마우스 끌기(drag-scroll.ts).
  const { className: dragClass, handlers: dragHandlers } = useDragScroll(scrollable);

  const showStart = scrollable && edges.start;
  const showEnd = scrollable && edges.end;

  return (
    <div
      className={[stickyTop === undefined ? "" : stickyClass, className].filter(Boolean).join(" ")}
      style={stickyTop === undefined ? undefined : { top: stickyTop }}
    >
      {/* 스크롤 버튼의 기준. className으로 바깥에 여백을 줘도 버튼은 탭 줄 높이에 맞는다. */}
      <div className="relative">
        <div
          {...listProps}
          {...dragHandlers}
          className={[
            // relative: 선이 이 줄 기준으로 놓여 스크롤과 함께 움직인다.
            "relative flex gap-1",
            scrollable
              ? "overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              : "",
            showStart ? "scroll-pl-16" : "",
            showEnd ? "scroll-pr-16" : "",
            dragClass,
          ]
            .filter(Boolean)
            .join(" ")}
          onFocus={(event) => {
            // 탭이 스크롤 영역 안에 있어도 스크롤 버튼에 가려질 수 있다. scroll-padding을 지키도록 다시 보이게 한다.
            // 줄 안에서 포커스를 받는 것은 탭(링크)뿐이다. 탭을 다른 요소로 감싸도 되게 깊이는 따지지 않는다.
            if (event.target !== event.currentTarget) {
              event.target.scrollIntoView({ block: "nearest", inline: "nearest" });
            }
          }}
          // 선은 줄 안에 놓여 스크롤해도 위치가 그대로라 넘침만 다시 잰다.
          onScroll={measureEdges}
          ref={listRef}
        >
          <LineContext.Provider value={line !== null}>{children}</LineContext.Provider>
          {line ? (
            // 탭 뒤에 두어 hover 배경 위에 그려진다.
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 h-0.75 bg-border-neutral-darker transition-[left,width] duration-200 motion-reduce:transition-none"
              style={{ left: line.left, width: line.width }}
            />
          ) : null}
        </div>
        {showStart ? (
          <ScrollButton
            onClick={() => {
              scrollBy(-1);
            }}
            side="start"
          />
        ) : null}
        {showEnd ? (
          <ScrollButton
            onClick={() => {
              scrollBy(1);
            }}
            side="end"
          />
        ) : null}
      </div>
    </div>
  );
}

// 마우스용 스크롤 버튼(Figma swiper). 키보드는 탭을 옮기면 되므로 포커스와 스크린리더에서 뺀다.
// 높이는 탭 줄(바깥 relative 안에서 흐름에 있는 유일한 요소)에 맞춘다.
function ScrollButton({
  side,
  onClick,
}: {
  side: "start" | "end";
  onClick: () => void;
}): React.JSX.Element {
  const start = side === "start";
  return (
    <div
      aria-hidden="true"
      className={[
        "absolute inset-y-0 flex items-center",
        start ? "left-0 flex-row-reverse" : "right-0",
      ].join(" ")}
    >
      <span
        className={[
          // 끝 색은 옆 버튼 영역 배경(surface-elevated-01)과 같아야 이어진다. alpha-base100은 다크모드에서 검정이라 쓰지 않는다.
          "h-full w-6 from-alpha-base0 from-27% to-surface-elevated-01",
          start ? "bg-linear-to-l" : "bg-linear-to-r",
        ].join(" ")}
      />
      <span
        className={[
          "flex h-full items-center bg-surface-elevated-01",
          start ? "pl-2" : "pr-2",
        ].join(" ")}
      >
        <ButtonIcon
          aria-label={start ? "이전 탭 보기" : "다음 탭 보기"}
          onClick={onClick}
          // aria-hidden 안이라 마우스로 눌러도 포커스를 받지 않게 한다(포커스가 숨긴 요소에 남지 않게).
          onMouseDown={(event) => {
            event.preventDefault();
          }}
          size="small"
          tabIndex={-1}
          variant="outlined"
        >
          <Icon
            className={["text-icon-gray", start ? "rotate-180" : ""].join(" ")}
            icon={arrowRight}
          />
        </ButtonIcon>
      </span>
    </div>
  );
}

export interface TabProps {
  /** 탭을 구분하는 값. 같은 value의 TabPanel과 짝이 된다. id에 쓰이므로 영문, 숫자, -, _로 쓴다. */
  value: string;
  /** 탭 글자. */
  children: React.ReactNode;
  /** 여백 같은 레이아웃용이다. */
  className?: string;
}

/** 탭 하나. 누르면 선택되고 짝인 TabPanel이 보인다. */
export function Tab({ value, children, className }: TabProps): React.JSX.Element {
  const { type, layout, selected, select, baseId } = useTabs();
  const isSelected = value === selected;
  const lineDrawn = useContext(LineContext);

  return (
    <button
      aria-controls={`${baseId}-panel-${idPart(value)}`}
      aria-selected={isSelected}
      className={tabClasses(type, layout, isSelected, lineDrawn, className)}
      id={`${baseId}-tab-${idPart(value)}`}
      onClick={() => {
        select(value);
      }}
      role="tab"
      tabIndex={isSelected ? 0 : -1}
      type="button"
    >
      {children}
    </button>
  );
}

export interface TabLinkProps {
  /** 이동할 주소. 신뢰할 수 없는 값(사용자 입력, 외부 데이터)에서 온 주소는 쓰는 쪽에서 검증한다(javascript: 등). React 19는 javascript: 주소를 막지만 React 18은 그대로 렌더한다. */
  href: string;
  /** 지금 보고 있는 페이지면 true. 선택된 탭 모양이 되고 aria-current="page"로 알린다. */
  current?: boolean;
  /** 앱의 라우터로 이동하려면 여기서 기본 동작을 막고 이동한다(예: Next.js `router.push`). */
  onClick?: React.MouseEventHandler<HTMLAnchorElement>;
  /** 탭 글자. */
  children: React.ReactNode;
  /** 여백 같은 레이아웃용이다. */
  className?: string;
}

/** TabNav 안의 링크 하나. */
export function TabLink({
  href,
  current = false,
  onClick,
  children,
  className,
}: TabLinkProps): React.JSX.Element {
  const context = useContext(TabNavContext);
  const lineDrawn = useContext(LineContext);
  if (!context) throw new Error("TabLink는 TabNav 안에서 써야 한다.");

  return (
    <a
      aria-current={current ? "page" : undefined}
      className={tabClasses(context.type, context.layout, current, lineDrawn, className)}
      // 링크를 끌면 브라우저의 링크 끌어 놓기가 시작돼 탭 줄 끌기가 끊긴다.
      draggable={false}
      href={href}
      onClick={onClick}
    >
      {children}
    </a>
  );
}

export interface TabPanelProps {
  /** 짝인 Tab의 value. */
  value: string;
  children: React.ReactNode;
  /** 여백 같은 레이아웃용이다. */
  className?: string;
}

/** 탭의 내용. 짝인 Tab이 선택됐을 때만 보인다. */
export function TabPanel({
  value,
  children,
  className,
}: TabPanelProps): React.JSX.Element {
  const { selected, baseId } = useTabs();
  return (
    <div
      aria-labelledby={`${baseId}-tab-${idPart(value)}`}
      className={className}
      hidden={value !== selected}
      id={`${baseId}-panel-${idPart(value)}`}
      role="tabpanel"
      tabIndex={0}
    >
      {children}
    </div>
  );
}
