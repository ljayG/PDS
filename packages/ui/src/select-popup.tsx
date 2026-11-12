// Select, TextFieldSelect가 함께 쓰는 목록 열기(드롭다운/바텀시트), 키보드 조작, 아이콘. exports에 등록하지 않는 내부 모듈이다.
// 목록 모양(listBase, listPlacement, listSizes, optionBase)과 useListPlacement, HighlightMatch는 SearchBar, 이메일 자동완성도 쓴다.

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { BottomSheet } from "./bottom-sheet";
import type { FieldSize } from "./field-input";
import { keepFocus } from "./field-message";

/** 트리거 크기는 입력 필드와 같다(`fieldSizes`). */
export type SelectSize = FieldSize;

export interface SelectOption {
  value: string;
  label: string;
}

export type SelectMobileType = "bottomSheet" | "dropdown";

// 값은 Figma PDS_v2 Select_box 기준. 목록은 그림자 shadow2(= shadow-floating)이고 트리거와 2px 겹친다.
// 선택 항목은 보라색 굵은 글자와 오른쪽 체크.
// Figma 정의가 없어 정한 것:
// - 목록은 항목 5개 높이까지 보이고 넘치면 스크롤된다(max-h = 항목 x 5 + padding 16 + 테두리 2).
// - 바텀시트 항목은 터치 영역을 위해 크기와 관계없이 large를 쓴다. 항목을 누르면 바로 적용하고 닫는다.
// - Figma의 왼쪽 이미지 슬롯, 비활성 항목, 검색은 1차에서 제외했다.
export const listSizes: Record<SelectSize, { list: string; option: string; check: string }> = {
  large: { list: "max-h-74.5", option: "h-14 p-3 rounded-large text-label-large", check: "size-6" },
  medium: {
    list: "max-h-64.5",
    option: "h-12 px-3 py-2.5 rounded-medium text-label-medium",
    check: "size-5",
  },
  small: { list: "max-h-54.5", option: "h-10 px-3 py-2 rounded-medium text-label-small", check: "size-4" },
};

// 목록 위치는 listPlacement로 따로 붙인다(트리거 아래 또는 위, 트리거와 2px 겹침).
export const listBase =
  "absolute inset-x-0 z-10 flex flex-col overflow-y-auto rounded-xlarge border " +
  "border-border-neutral-light bg-surface-elevated-03 p-2 shadow-floating";

export const listPlacement = { below: "top-full -mt-0.5", above: "bottom-full -mb-0.5" } as const;

/**
 * 목록 항목 글자 안에서 입력한 글자와 처음 일치하는 부분(대소문자 무시, 위치 무관)을 primary 색으로 칠한다. SearchBar 제안, 이메일 자동완성이 쓴다.
 * 색만 바뀌므로 스크린리더는 항목 글자를 그대로 읽는다. 같은 부분이 없으면 그대로 보여준다.
 */
export function HighlightMatch({ text, query }: { text: string; query: string }): React.JSX.Element {
  const start = query ? text.toLowerCase().indexOf(query.toLowerCase()) : -1;
  if (start < 0) return <>{text}</>;
  const end = start + query.length;
  return (
    <>
      {text.slice(0, start)}
      <span className="text-text-primary">{text.slice(start, end)}</span>
      {text.slice(end)}
    </>
  );
}

/**
 * 목록을 트리거 아래와 위 중 어디에 열지 정한다. 아래 공간이 모자라고 위가 더 넓으면 위.
 * 아래로 그린 목록을 칠하기 전에 잰다. 기준은 목록이 붙은 relative 부모(offsetParent)다.
 * 목록 높이는 항목 수에 따라 달라서(최대 5개 높이) 항목 수가 바뀌면 다시 잰다. 닫히면 아래로 돌아간다.
 */
export function useListPlacement(
  open: boolean,
  listRef: React.RefObject<HTMLElement>,
  itemCount: number,
): keyof typeof listPlacement {
  const [placement, setPlacement] = useState<keyof typeof listPlacement>("below");
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!open || !list?.offsetParent) {
      setPlacement("below");
      return;
    }
    const anchor = list.offsetParent.getBoundingClientRect();
    const below = window.innerHeight - anchor.bottom;
    setPlacement(list.offsetHeight > below && anchor.top > below ? "above" : "below");
  }, [open, listRef, itemCount]);
  return placement;
}

export const optionBase =
  "flex shrink-0 cursor-pointer items-center gap-2 active:bg-action-neutral-pressed";

// Tailwind md 브레이크포인트. 이보다 넓으면 PC로 보고 드롭다운을 연다.
const desktopQuery = "(min-width: 48rem)";

type Mode = "dropdown" | "sheet" | null;

interface SelectPopupOptions {
  /** 목록, 항목 id의 접두사. */
  baseId: string;
  options: SelectOption[];
  /** 선택된 값(제어). 생략하면 `defaultValue`로 시작해 내부에서 관리한다. */
  value: string | undefined;
  defaultValue: string | undefined;
  /** 같은 값을 다시 고르면 호출하지 않는다. */
  onChange: ((value: string) => void) | undefined;
  locked: boolean;
  mobileType: SelectMobileType;
  size: SelectSize;
  /** 목록(listbox)의 접근 가능한 이름. */
  listName: { "aria-label"?: string; "aria-labelledby"?: string };
  sheetTitle: React.ReactNode;
}

/**
 * 선택값 상태와 트리거 버튼에 펼칠 props, 목록 요소를 돌려준다.
 * 트리거에는 `role="combobox"`, `type="button"`, `expanded`, `controls`를 직접 적는다(린트가 spread를 읽지 못함).
 * 드롭다운은 `position: relative`인 부모 아래에 absolute로 붙으므로 `dropdown`은 그 부모 안에, `sheet`는 아무 곳에나 둔다.
 * `wrapperRef` 바깥을 누르면 드롭다운이 닫힌다.
 */
export function useSelectPopup({
  baseId,
  options,
  value,
  defaultValue,
  onChange,
  locked,
  mobileType,
  size,
  listName,
  sheetTitle,
}: SelectPopupOptions): {
  selectedOption: SelectOption | undefined;
  wrapperRef: React.RefObject<HTMLDivElement>;
  dropdownOpen: boolean;
  /** 트리거의 aria-expanded, aria-controls. */
  expanded: boolean;
  controls: string | undefined;
  triggerProps: React.ButtonHTMLAttributes<HTMLButtonElement>;
  dropdown: React.ReactNode;
  sheet: React.ReactNode;
} {
  const listId = `${baseId}-list`;
  const optionId = (index: number): string => `${baseId}-option-${index}`;

  const [innerValue, setInnerValue] = useState(defaultValue);
  const selected = value !== undefined ? value : innerValue;
  const selectedIndex = options.findIndex((option) => option.value === selected);

  const [mode, setMode] = useState<Mode>(null);
  const [active, setActive] = useState(0);
  // 막 열었을 때 선택 항목이 보이게 스크롤한다(마우스 hover로 활성 항목이 바뀔 때는 스크롤하지 않는다).
  const scrollToActive = useRef(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const activeId = mode === "dropdown" ? optionId(active) : undefined;

  const open = (): void => {
    if (locked || options.length === 0) return;
    if (!window.matchMedia(desktopQuery).matches && mobileType === "bottomSheet") {
      setMode("sheet");
      return;
    }
    scrollToActive.current = true;
    setActive(Math.max(selectedIndex, 0));
    setMode("dropdown");
  };
  const close = (): void => {
    setMode(null);
  };
  const choose = (option: SelectOption): void => {
    if (value === undefined) setInnerValue(option.value);
    if (option.value !== selected) onChange?.(option.value);
    close();
  };

  // 드롭다운이 열려 있을 때 바깥을 누르면 닫는다. 클릭해도 버튼에 포커스가 가지 않는 브라우저(Safari 등)에서는
  // blur가 생기지 않으므로 필요하다.
  useEffect(() => {
    if (mode !== "dropdown") return;
    const onPointerDown = (event: PointerEvent): void => {
      if (!wrapperRef.current?.contains(event.target as Node)) close();
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [mode]);

  const placement = useListPlacement(mode === "dropdown", listRef, options.length);

  useEffect(() => {
    if (!activeId || !scrollToActive.current) return;
    scrollToActive.current = false;
    document.getElementById(activeId)?.scrollIntoView({ block: "nearest" });
  }, [activeId]);

  // 키보드: 닫힘에서 Enter/Space/화살표로 열고, 열림에서 화살표·Home·End로 이동, Enter/Space로 선택,
  // Esc로 닫는다(Modal 안에서도 Modal이 함께 닫히지 않게 기본 동작을 막는다). Tab은 blur로 닫힌다.
  const onKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>): void => {
    const { key } = event;
    if (mode !== "dropdown") {
      if (key === "Enter" || key === " " || key === "ArrowDown" || key === "ArrowUp") {
        event.preventDefault();
        open();
      }
      return;
    }
    const last = options.length - 1;
    const moves: Record<string, number> = {
      ArrowDown: Math.min(active + 1, last),
      ArrowUp: Math.max(active - 1, 0),
      Home: 0,
      End: last,
    };
    if (key in moves) {
      event.preventDefault();
      setActive(moves[key]);
      // 활성 항목이 그대로여도(예: 맨 위에서 Home) 목록을 스크롤했을 수 있어 바로 맞춘다.
      document.getElementById(optionId(moves[key]))?.scrollIntoView({ block: "nearest" });
    } else if (key === "Enter" || key === " ") {
      event.preventDefault();
      // 열린 채 options가 줄었을 수 있다.
      const option = active < options.length ? options[active] : undefined;
      if (option) choose(option);
    } else if (key === "Escape") {
      event.preventDefault();
      close();
    }
  };

  // 드롭다운 항목은 트리거가 포커스를 가진 채 aria-activedescendant로 가리키고(마우스는 hover로 이동),
  // 시트 항목은 각각 Tab으로 이동해 Enter/Space로 고른다.
  const renderOption = (option: SelectOption, index: number, inSheet: boolean): React.JSX.Element => {
    const isSelected = index === selectedIndex;
    const optionSize = inSheet ? "large" : size;
    const { option: row, check } = listSizes[optionSize];
    const modeProps: React.LiHTMLAttributes<HTMLLIElement> = inSheet
      ? {
          tabIndex: 0,
          onKeyDown: (event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              choose(option);
            }
          },
        }
      : {
          id: optionId(index),
          // 터치 스크롤 중에 회색 배경이 남지 않게 마우스일 때만 따라간다.
          onPointerMove: (event) => {
            if (event.pointerType === "mouse") setActive(index);
          },
        };
    let highlight = "";
    if (inSheet) highlight = "hover:bg-action-neutral-hover";
    else if (index === active) highlight = "bg-action-neutral-hover";
    return (
      // 키보드는 modeProps(시트 항목) 또는 트리거(드롭다운)가 처리한다.
      // eslint-disable-next-line jsx-a11y/click-events-have-key-events -- 위 설명 참고
      <li
        aria-selected={isSelected}
        className={[
          optionBase,
          row,
          isSelected ? "font-semibold text-text-primary" : "text-text-basic",
          highlight,
        ].join(" ")}
        key={option.value}
        onClick={() => {
          choose(option);
        }}
        role="option"
        {...modeProps}
      >
        <span className="min-w-0 flex-1 truncate">{option.label}</span>
        <span className={`flex shrink-0 items-center justify-center ${check}`}>
          {isSelected ? <CheckIcon size={optionSize} /> : null}
        </span>
      </li>
    );
  };

  return {
    selectedOption: selectedIndex >= 0 ? options[selectedIndex] : undefined,
    wrapperRef,
    dropdownOpen: mode === "dropdown",
    expanded: mode !== null,
    controls: mode === "dropdown" ? listId : undefined,
    triggerProps: {
      "aria-activedescendant": activeId,
      "aria-haspopup": "listbox",
      // 드롭다운만 닫는다. 바텀시트는 열리면서 포커스를 가져가므로 여기서 닫으면 안 된다.
      onBlur: () => {
        if (mode === "dropdown") close();
      },
      onClick: (event) => {
        // 클릭으로 포커스가 가지 않는 브라우저(Safari 등)에서도 키보드 조작이 되게 한다.
        event.currentTarget.focus();
        if (mode === "dropdown") close();
        else open();
      },
      onKeyDown,
    },
    dropdown:
      mode === "dropdown" ? (
        <ul
          className={`${listBase} ${listPlacement[placement]} ${listSizes[size].list}`}
          id={listId}
          onMouseDown={keepFocus}
          ref={listRef}
          role="listbox"
          {...listName}
        >
          {options.map((option, index) => renderOption(option, index, false))}
        </ul>
      ) : null,
    sheet:
      mobileType === "bottomSheet" ? (
        <BottomSheet onClose={close} open={mode === "sheet"} title={sheetTitle}>
          <ul role="listbox" {...listName}>
            {options.map((option, index) => renderOption(option, index, true))}
          </ul>
        </BottomSheet>
      ) : null,
  };
}

// Figma icon/chevron-down. 크기별 원본(20/18/16)을 그대로 쓴다. 열려도 회전하지 않는다(Figma 기준).
const chevronPaths: Record<SelectSize, { className: string; viewBox: string; d: string }> = {
  large: {
    className: "size-5",
    viewBox: "0 0 20 20",
    d: "M14.7021 7.02067C14.9666 6.76481 15.3885 6.77189 15.6445 7.03613C15.9006 7.30068 15.8944 7.72326 15.6299 7.97933L10.4639 12.9793C10.2054 13.2295 9.79462 13.2294 9.53613 12.9793L4.3693 7.97933L4.32292 7.92887C4.10527 7.67056 4.11386 7.28411 4.35384 7.03613C4.59394 6.78803 4.98045 6.76651 5.24577 6.97591L5.29704 7.02067L9.99919 11.5715L14.7021 7.02067Z",
  },
  medium: {
    className: "size-4.5",
    viewBox: "0 0 18 18",
    d: "M13.2319 6.3186C13.47 6.08833 13.8496 6.09471 14.0801 6.33252C14.3105 6.57061 14.305 6.95093 14.0669 7.1814L9.41748 11.6814C9.18489 11.9065 8.81516 11.9065 8.58252 11.6814L3.93237 7.1814L3.89062 7.13599C3.69474 6.90351 3.70248 6.5557 3.91846 6.33252C4.13454 6.10923 4.4824 6.08986 4.72119 6.27832L4.76733 6.3186L8.99927 10.4143L13.2319 6.3186Z",
  },
  small: {
    className: "size-4",
    viewBox: "0 0 16 16",
    d: "M11.7617 5.61654C11.9733 5.41185 12.3108 5.41752 12.5156 5.62891C12.7205 5.84054 12.7155 6.17861 12.5039 6.38346L8.37109 10.3835C8.16434 10.5836 7.8357 10.5835 7.62891 10.3835L3.49544 6.38346L3.45833 6.3431C3.28422 6.13645 3.29109 5.82729 3.48307 5.62891C3.67515 5.43043 3.98436 5.41321 4.19661 5.58073L4.23763 5.61654L7.99935 9.25716L11.7617 5.61654Z",
  },
};

/** 잠금(disabled/read only) 상태면 회색. */
export function ChevronIcon({ size, locked }: { size: SelectSize; locked: boolean }): React.JSX.Element {
  const { className, viewBox, d } = chevronPaths[size];
  return (
    <svg
      aria-hidden="true"
      className={`shrink-0 ${className} ${locked ? "text-icon-disabled-on" : "text-icon-gray"}`}
      fill="none"
      viewBox={viewBox}
    >
      <path d={d} fill="currentColor" />
    </svg>
  );
}

// Figma 선택 표시 check. 아이콘(24/16/12.8)을 슬롯(24/20/16) 가운데에 두도록 viewBox를 넓혔다.
// 선 굵기가 크기마다 달라(2.6/2.4/2) 하나의 path를 늘이지 않는다.
const checkPaths: Record<SelectSize, { viewBox: string; d: string; width: number }> = {
  large: { viewBox: "0 0 24 24", d: "M19.48 6L10.84 18L4.6 12.72", width: 2.6 },
  medium: { viewBox: "-2 -2 20 20", d: "M14 3.2L6.8 13.2L1.6 8.8", width: 2.4 },
  small: { viewBox: "-1.6 -1.6 16 16", d: "M11.2 2.56L5.44 10.56L1.28 7.04", width: 2 },
};

function CheckIcon({ size }: { size: SelectSize }): React.JSX.Element {
  const { viewBox, d, width } = checkPaths[size];
  return (
    <svg aria-hidden="true" className="size-full text-icon-primary" fill="none" viewBox={viewBox}>
      <path
        d={d}
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={width}
      />
    </svg>
  );
}

/** 트리거 글자 색과 커서. 미선택은 placeholder 색, 선택값은 text-basic(Figma 정의 없어 정함). */
export function triggerTextStyle(
  disabled: boolean | undefined,
  readOnly: boolean | undefined,
  hasValue: boolean,
): { text: string; cursor: string } {
  if (disabled) return { text: "text-text-disabled-on", cursor: "cursor-not-allowed" };
  if (readOnly) return { text: "text-text-subtle", cursor: "cursor-default" };
  return { text: hasValue ? "text-text-basic" : "text-text-disabled", cursor: "cursor-pointer" };
}
