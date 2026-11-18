"use client";

import { createContext, useContext, useId, useState } from "react";
import { chevronDownPath } from "./icon-paths";

export type AccordionSize = "large" | "medium";

interface AccordionContextValue {
  size: AccordionSize;
  headingAs: "h2" | "h3" | "h4";
  contentInset: boolean;
  isOpen: (value: string) => boolean;
  toggle: (value: string) => void;
}

const AccordionContext = createContext<AccordionContextValue | null>(null);

function useAccordion(): AccordionContextValue {
  const context = useContext(AccordionContext);
  if (!context) throw new Error("AccordionItem은 Accordion 안에서 써야 한다.");
  return context;
}

interface AccordionBaseProps {
  /** AccordionItem들. */
  children: React.ReactNode;
  size?: AccordionSize;
  /** 각 항목 제목을 감싸는 제목 요소. 페이지의 제목 단계에 맞춰 고른다. 기본 h3. */
  headingAs?: "h2" | "h3" | "h4";
  /**
   * 펼친 본문에 헤더와 같은 좌우 여백을 줘서 헤더 내용(아이콘이 있으면 아이콘, 없으면 제목)과 시작 위치를 맞춘다. 기본 true.
   * false면 Figma 시안처럼 본문이 항목 왼쪽 끝에서 시작한다. 헤더 좌우 여백이 0인 large는 차이가 없다.
   */
  contentInset?: boolean;
  /** 여백, 너비 같은 레이아웃용이다. */
  className?: string;
}

/**
 * 섹션을 접고 펼치는 목록(Figma accordion).
 * - `type="single"`(기본, 토글형): 한 번에 하나만 열린다. 다른 항목을 열면 앞의 것은 닫히고, 열린 항목을 다시 누르면 닫힌다.
 * - `type="multiple"`(멀티형): 항목마다 따로 열고 닫는다.
 */
export type AccordionProps = AccordionBaseProps &
  (
    | {
        type?: "single";
        /** 열린 항목의 value(제어). 모두 닫혔으면 null. 생략하면 defaultValue로 시작해 내부에서 관리한다. */
        value?: string | null;
        defaultValue?: string | null;
        onChange?: (value: string | null) => void;
      }
    | {
        type: "multiple";
        /** 열린 항목들의 value(제어). */
        value?: string[];
        defaultValue?: string[];
        onChange?: (value: string[]) => void;
      }
  );

const toList = (value: string | string[] | null | undefined): string[] => {
  if (value === null || value === undefined) return [];
  return Array.isArray(value) ? value : [value];
};

export function Accordion(props: AccordionProps): React.JSX.Element {
  const {
    children,
    size = "large",
    headingAs = "h3",
    contentInset = true,
    className,
  } = props;
  const [inner, setInner] = useState<string[]>(() =>
    toList(props.defaultValue),
  );
  const open = props.value === undefined ? inner : toList(props.value);
  const isOpen = (value: string): boolean =>
    open.some((item) => item === value);

  const toggle = (value: string): void => {
    const wasOpen = isOpen(value);
    if (props.type === "multiple") {
      const next = wasOpen
        ? open.filter((item) => item !== value)
        : [...open, value];
      if (props.value === undefined) setInner(next);
      props.onChange?.(next);
      return;
    }
    const next = wasOpen ? null : value;
    if (props.value === undefined) setInner(toList(next));
    props.onChange?.(next);
  };

  return (
    <AccordionContext.Provider
      value={{ size, headingAs, contentInset, isOpen, toggle }}
    >
      <div className={className}>{children}</div>
    </AccordionContext.Provider>
  );
}

// 값은 Figma PDS_v2 Accordion(11389:85318) 기준. 항목마다 위 구분선 1px과 위아래 4px, 항목 사이 간격은 없다.
// 헤더: large 위아래 20(좌우 0) radius 16 제목 18px / medium 사방 16 radius 14 제목 16px. 열리면 제목이 SemiBold, secondary 색.
// 배경: hover action-primary-hover, pressed action-primary-pressed. Figma 본문은 아래 여백만 있다(large 24, medium 20).
// Figma는 열린 항목의 아래 4px이 없다. 열고 닫을 때 높이가 튀지 않게 항목의 아래 4px은 두고 본문 아래 여백에서 4px을 뺀다(large 20+4, medium 16+4).
// Figma 정의가 없어 정한 것:
// - 열림은 아래 화살표를 180도 돌려 표시한다(가이드 기준, Figma 변형은 위 화살표로 교체). 화살표 색은 icon-gray.
// - 열고 닫을 때 0.2초 동안 높이가 바뀐다. 동작 줄이기 설정이면 바로 바뀐다.
// - 열린 헤더에도 hover, pressed 배경을 준다. disabled는 회색 글자, 누를 수 없음.
// - 제목은 길면 줄바꿈한다(Figma는 한 줄 말줄임). 자주 묻는 질문처럼 긴 제목을 위해서다.
// - 본문은 기본으로 헤더와 같은 좌우 여백(inset)을 둬 헤더 내용의 시작 위치에 맞춘다. Figma medium은 제목 x=16, 본문 x=0으로 어긋나고
//   화면 전체 폭 목록에서 본문이 화면 끝에 붙는다. 시안의 본문은 자리표시자라 디자이너 확인 전까지 이렇게 둔다.
//   시안대로 하려면 contentInset={false}.
const sizes: Record<
  AccordionSize,
  { header: string; title: string; arrow: string; panel: string; inset: string }
> = {
  large: {
    header: "py-5 rounded-max",
    title: "text-body-large",
    arrow: "size-5",
    panel: "pb-5",
    inset: "",
  },
  medium: {
    header: "p-4 rounded-xlarge",
    title: "text-body-medium",
    arrow: "size-4",
    panel: "pb-4",
    inset: "px-4",
  },
};

// disabled는 버튼의 회색 글자를 그대로 물려받는다.
function titleColor(open: boolean, disabled: boolean): string {
  if (disabled) return "";
  return open ? "font-semibold text-text-secondary" : "text-text-basic";
}

export interface AccordionItemProps {
  /** 항목을 구분하는 값. */
  value: string;
  /** 헤더 제목. */
  title: React.ReactNode;
  /** 제목 앞 아이콘(svg, 24px, Figma `image` 슬롯). 장식으로 처리한다. */
  icon?: React.ReactNode;
  /** 펼친 본문. */
  children: React.ReactNode;
  disabled?: boolean;
  /** 여백 같은 레이아웃용이다. */
  className?: string;
}

/** 아코디언의 한 항목. 제목 버튼과 펼쳐지는 본문으로 이뤄진다. */
export function AccordionItem({
  value,
  title,
  icon,
  children,
  disabled = false,
  className,
}: AccordionItemProps): React.JSX.Element {
  const {
    size,
    headingAs: Heading,
    contentInset,
    isOpen,
    toggle,
  } = useAccordion();
  const style = sizes[size];
  const open = isOpen(value);
  const buttonId = useId();
  const panelId = useId();

  return (
    <div
      className={["border-t border-divider-neutral-light py-1", className]
        .filter(Boolean)
        .join(" ")}
    >
      <Heading>
        <button
          aria-controls={panelId}
          aria-expanded={open}
          className={[
            "flex w-full items-center gap-4 text-left transition-colors duration-200",
            style.header,
            disabled
              ? "cursor-not-allowed text-text-disabled"
              : "cursor-pointer hover:bg-action-primary-hover active:bg-action-primary-pressed",
          ].join(" ")}
          disabled={disabled}
          id={buttonId}
          onClick={() => {
            toggle(value);
          }}
          type="button"
        >
          <span className="flex min-w-0 flex-1 items-center gap-2">
            {icon ? (
              <span
                aria-hidden="true"
                className="inline-flex size-6 shrink-0 [&>svg]:size-full"
              >
                {icon}
              </span>
            ) : null}
            <span
              className={`break-keep ${style.title} ${titleColor(open, disabled)}`}
            >
              {title}
            </span>
          </span>
          <svg
            aria-hidden="true"
            className={[
              "shrink-0 transition-transform duration-200 motion-reduce:transition-none",
              disabled ? "text-text-disabled" : "text-icon-gray",
              open ? "rotate-180" : "",
              style.arrow,
            ].join(" ")}
            fill="none"
            viewBox="0 0 20 20"
          >
            <path d={chevronDownPath} fill="currentColor" />
          </svg>
        </button>
      </Heading>
      {/* 닫혀 있을 때도 높이 0으로 남겨 두어 부드럽게 열고 닫는다. visibility로 숨겨 포커스와 스크린리더에서 빠진다. */}
      <div
        aria-labelledby={buttonId}
        className={[
          "grid transition-[grid-template-rows,visibility] duration-200 motion-reduce:transition-none",
          open ? "visible grid-rows-[1fr]" : "invisible grid-rows-[0fr]",
        ].join(" ")}
        id={panelId}
        role="region"
      >
        <div className="overflow-hidden">
          <div
            className={[style.panel, contentInset ? style.inset : ""].join(" ")}
          >
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
