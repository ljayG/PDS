// Select, TextFieldSelect가 함께 쓰는 목록 열기(드롭다운/바텀시트), 키보드 조작, 아이콘. exports에 등록하지 않는 내부 모듈이다.
// 목록 모양(listBase, listPlacement, listSizes, optionBase)과 useListPlacement, HighlightMatch는 SearchBar, 이메일 자동완성도 쓴다.

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { chevronDown } from "@acme/icons";
import type { IconSize } from "@acme/icons";
import { BottomSheet } from "./bottom-sheet";
import type { FieldSize } from "./field-input";
import { keepFocus } from "./field-message";
import { Icon } from "./icon";

/** 트리거 크기는 입력 필드와 같다(`fieldSizes`). */
export type SelectSize = FieldSize;

export interface SelectOption {
  value: string;
  label: string;
}

export type SelectMobileType = "bottomSheet" | "dropdown";

// 값은 Figma PDS_v2 Select_box 기준. 목록은 그림자 shadow2(= shadow-floating)이고 Figma에서는 트리거와 2px 겹친다.
// 선택 항목은 보라색 굵은 글자와 오른쪽 체크.
// 겹침은 absolute 경로(SearchBar, 이메일 자동완성, Popover API 미지원 폴백)에만 남긴다. Select, TextFieldSelect,
// Calendar의 Popover 경로는 overflow 대응 작업에서 겹침 없이 바로 아래(또는 위)에 열기로 정해 Figma와 다르다.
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

/**
 * Select, TextFieldSelect, Calendar 년·월의 드롭다운 목록을 `popover="manual"`로 top layer에 올린다.
 * overflow가 막힌 부모(Modal 패널, 시트 본문, Accordion, Table 등)나 transform 조상에 잘리지 않고 Modal 위에도 그려진다.
 * 위치와 너비는 `anchorRef` 박스 기준이다. 겹침 없이 바로 아래에 열고, 아래 공간이 모자라고 위가 더 넓으면 위에 연다.
 * 스크롤할 때 목록이 트리거를 따라간다. JS로 좌표를 고치면 스크롤보다 한 프레임 늦어 흔들리므로 브라우저가 붙이게 한다.
 * - 목록은 문서 좌표(absolute, top layer의 기준은 문서 처음)라 페이지 스크롤은 브라우저가 함께 옮긴다.
 * - 스크롤 상자 안의 스크롤: CSS anchor positioning을 지원하면(Chrome·Edge 125+, Safari 26+) 트리거에 anchor-name을 달아
 *   브라우저가 붙인다. 아니면 JS로 다시 잰다(이때는 조금 흔들릴 수 있다).
 * 위·아래 방향은 연 순간 정하고 닫힐 때까지 유지한다(항목 수가 바뀌어도).
 * 트리거의 목록이 붙는 쪽 끝(위·아래)이 화면이나 스크롤 박스(Modal 본문 등) 안쪽 밖으로 나가거나,
 * 트리거가 가로로 완전히 밖으로 나가면 닫는다. top layer라 그대로 두면 고정 헤더나 Modal 머리 위에 목록만 떠 있게 된다.
 * 처음 열 때는 검사하지 않는다(처음부터 잘린 트리거도 예전처럼 열린다).
 * Popover API가 없는 브라우저에서는 아무것도 하지 않아 기존 absolute 배치(listPlacement)로 열린다. 이때는 overflow 부모 안에서 잘린다.
 * popover 속성은 여기서 붙인다. React 18 타입에 없고, 미지원 브라우저에서 붙이지 않기 위해서다.
 */
function useTopLayerList(
  open: boolean,
  listRef: React.RefObject<HTMLElement>,
  anchorRef: React.RefObject<HTMLElement>,
  itemCount: number,
  baseId: string,
  onDismiss: () => void,
): void {
  const dismissRef = useRef(onDismiss);
  dismissRef.current = onDismiss;
  // 연 순간 정한 방향(위면 true). 닫히면 비운다.
  const aboveRef = useRef<boolean | null>(null);
  useLayoutEffect(() => {
    const list = listRef.current;
    const anchor = anchorRef.current;
    if (!open) aboveRef.current = null;
    if (!open || !list || !anchor || !("showPopover" in list)) return;

    // 트리거를 자르는 스크롤 박스(overflow가 visible이 아닌 조상)를 열 때 한 번 모은다. html, body는 화면으로 대신 본다.
    // top layer(Modal dialog 등)나 fixed 조상에서 멈춘다. 그 위의 조상은 트리거를 자르지 않는다.
    // 그런 조상이 있으면 트리거는 페이지 스크롤에 움직이지 않으므로 목록도 화면 좌표(fixed)로 둔다.
    const clips: Element[] = [];
    let fixedContext = false;
    for (let node = anchor.parentElement; node && node !== document.body; node = node.parentElement) {
      const style = getComputedStyle(node);
      if (style.overflowX !== "visible" || style.overflowY !== "visible") clips.push(node);
      if (style.position === "fixed" || node.matches(":modal, :popover-open")) {
        fixedContext = true;
        break;
      }
    }
    // 목록이 붙는 쪽 끝이 영역(테두리·스크롤바를 뺀 안쪽) 밖이거나, 가로로 완전히 밖이면 가려진 것으로 본다.
    const hidden = (box: DOMRect, above: boolean): boolean => {
      const edge = above ? box.top : box.bottom;
      const outside = (top: number, left: number, height: number, width: number): boolean =>
        edge < top || edge > top + height || box.right < left || box.left > left + width;
      const root = document.documentElement;
      return (
        outside(0, 0, root.clientHeight, root.clientWidth) ||
        clips.some((clip) => {
          const rect = clip.getBoundingClientRect();
          return outside(rect.top + clip.clientTop, rect.left + clip.clientLeft, clip.clientHeight, clip.clientWidth);
        })
      );
    };

    const box = anchor.getBoundingClientRect();
    const firstOpen = aboveRef.current === null;
    // 항목 수가 바뀌어 다시 실행될 때는 열린 동안이므로, 목록과 트리거를 건드리기 전에 가려졌는지 검사한다.
    if (!firstOpen && hidden(box, aboveRef.current === true)) {
      dismissRef.current();
      return;
    }

    list.setAttribute("popover", "manual");
    if (!list.matches(":popover-open")) list.showPopover();
    // UA의 popover 기본값(inset 0, margin auto)을 덮는다. border, padding, 배경은 listBase 클래스가 정한다.
    Object.assign(list.style, { position: fixedContext ? "fixed" : "absolute", margin: "0", right: "auto" });
    // anchor-name은 문서 안에서 겹치면 안 되므로 목록의 id(useId)로 만든다. ident에 못 쓰는 글자(:)는 뺀다.
    const anchored = CSS.supports("anchor-name: --a") && CSS.supports("width: anchor-size(width)");
    const name = `--pds-select-${baseId.replace(/[^\w-]/g, "")}`;
    if (anchored) {
      anchor.style.setProperty("anchor-name", name);
      list.style.setProperty("position-anchor", name);
      Object.assign(list.style, { left: "anchor(left)", width: "anchor-size(width)" });
    }

    const apply = (next: DOMRect, above: boolean): void => {
      if (anchored) {
        list.style.top = above ? "auto" : "anchor(bottom)";
        list.style.bottom = above ? "anchor(top)" : "auto";
        return;
      }
      // 문서 좌표(fixed면 화면 좌표). 위로 열 때의 bottom은 기준 상자(화면 높이) 아래 끝에서 잰다.
      const scrollX = fixedContext ? 0 : window.scrollX;
      const scrollY = fixedContext ? 0 : window.scrollY;
      list.style.left = `${next.left + scrollX}px`;
      list.style.width = `${next.width}px`;
      list.style.top = above ? "auto" : `${next.bottom + scrollY}px`;
      list.style.bottom = above ? `${document.documentElement.clientHeight - next.top - scrollY}px` : "auto";
    };

    if (firstOpen) {
      // 폭을 먼저 맞춘 뒤 목록 높이를 재서 방향을 정한다.
      apply(box, false);
      const below = document.documentElement.clientHeight - box.bottom;
      aboveRef.current = list.offsetHeight > below && box.top > below;
    }
    const above = aboveRef.current === true;
    apply(box, above);

    const follow = (): void => {
      const next = anchor.getBoundingClientRect();
      if (hidden(next, above)) dismissRef.current();
      else if (!anchored) apply(next, above);
    };
    const onScroll = (event: Event): void => {
      if (!list.contains(event.target as Node)) follow();
    };
    document.addEventListener("scroll", onScroll, { capture: true, passive: true });
    window.addEventListener("resize", follow);
    return () => {
      document.removeEventListener("scroll", onScroll, { capture: true });
      window.removeEventListener("resize", follow);
      // 같은 트리거를 다른 목록(Calendar 년·월)이 이어서 쓸 수 있어 내가 단 이름일 때만 지운다.
      if (anchor.style.getPropertyValue("anchor-name") === name) anchor.style.removeProperty("anchor-name");
      list.style.removeProperty("position-anchor");
      if (list.matches(":popover-open")) list.hidePopover();
    };
  }, [open, listRef, anchorRef, itemCount, baseId]);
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
  /** 드롭다운의 위치와 너비 기준 박스. `dropdown`을 넣는 `position: relative` 부모와 같은 요소를 준다. */
  anchorRef: React.RefObject<HTMLElement>;
  /** 드롭다운 목록에 더할 클래스. 트리거가 좁을 때 최소 폭(예: `min-w-28`)을 줄 때 쓴다. */
  listClassName?: string;
}

/**
 * 선택값 상태와 트리거 버튼에 펼칠 props, 목록 요소를 돌려준다.
 * 트리거에는 `role="combobox"`, `type="button"`, `expanded`, `controls`를 직접 적는다(린트가 spread를 읽지 못함).
 * 드롭다운은 top layer에 `anchorRef` 기준으로 열린다(useTopLayerList). Popover API가 없으면 `position: relative`인
 * 부모 아래에 absolute로 붙으므로 `dropdown`은 그 부모(anchorRef) 안에, `sheet`는 아무 곳에나 둔다.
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
  anchorRef,
  listClassName,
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
  const [activeState, setActiveState] = useState(0);
  // 열린 채 options가 줄 수 있어 마지막 항목 안으로 맞춘다. 빈 목록이면 가리킬 항목이 없다.
  const active = Math.min(activeState, options.length - 1);
  // 막 열었을 때 선택 항목이 보이게 스크롤한다(마우스 hover로 활성 항목이 바뀔 때는 스크롤하지 않는다).
  const scrollToActive = useRef(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const activeId = mode === "dropdown" && active >= 0 ? optionId(active) : undefined;

  const open = (): void => {
    if (locked || options.length === 0) return;
    if (!window.matchMedia(desktopQuery).matches && mobileType === "bottomSheet") {
      setMode("sheet");
      return;
    }
    scrollToActive.current = true;
    setActiveState(Math.max(selectedIndex, 0));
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
  useTopLayerList(mode === "dropdown", listRef, anchorRef, options.length, baseId, close);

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
      setActiveState(moves[key]);
      // 활성 항목이 그대로여도(예: 맨 위에서 Home) 목록을 스크롤했을 수 있어 바로 맞춘다.
      document.getElementById(optionId(moves[key]))?.scrollIntoView({ block: "nearest" });
    } else if (key === "Enter" || key === " ") {
      event.preventDefault();
      const option = active >= 0 ? options[active] : undefined;
      if (option) choose(option);
    } else if (key === "Escape") {
      event.preventDefault();
      close();
    }
  };

  // 드롭다운 항목은 트리거가 포커스를 가진 채 aria-activedescendant로 가리키고(마우스는 hover로 이동),
  // 시트 목록은 Tab 정지점이 하나(선택 항목, 없으면 첫 항목)이고 방향키·Home·End로 항목을 옮겨 Enter/Space로 고른다(APG listbox).
  const sheetTabIndex = selectedIndex >= 0 ? selectedIndex : 0;
  const renderOption = (option: SelectOption, index: number, inSheet: boolean): React.JSX.Element => {
    const isSelected = index === selectedIndex;
    const optionSize = inSheet ? "large" : size;
    const { option: row, check } = listSizes[optionSize];
    const modeProps: React.LiHTMLAttributes<HTMLLIElement> = inSheet
      ? {
          tabIndex: index === sheetTabIndex ? 0 : -1,
          onKeyDown: (event) => {
            const item = event.currentTarget;
            const list = item.parentElement;
            const targets: Record<string, Element | null | undefined> = {
              ArrowDown: item.nextElementSibling,
              ArrowUp: item.previousElementSibling,
              Home: list?.firstElementChild,
              End: list?.lastElementChild,
            };
            if (event.key in targets) {
              event.preventDefault();
              const target = targets[event.key];
              if (target instanceof HTMLElement) target.focus();
            } else if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              choose(option);
            }
          },
        }
      : {
          id: optionId(index),
          // 터치 스크롤 중에 회색 배경이 남지 않게 마우스일 때만 따라간다.
          onPointerMove: (event) => {
            if (event.pointerType === "mouse") setActiveState(index);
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
          className={[listBase, listPlacement[placement], listSizes[size].list, listClassName]
            .filter(Boolean)
            .join(" ")}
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
const chevronSizes: Record<SelectSize, IconSize> = {
  large: 20,
  medium: 18,
  small: 16,
};

/** 잠금(disabled/read only) 상태면 회색. */
export function ChevronIcon({ size, locked }: { size: SelectSize; locked: boolean }): React.JSX.Element {
  return (
    <Icon
      className={`shrink-0 ${locked ? "text-icon-disabled-on" : "text-icon-gray"}`}
      icon={chevronDown}
      size={chevronSizes[size]}
    />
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
