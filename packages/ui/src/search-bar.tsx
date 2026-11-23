"use client";

import { forwardRef, useEffect, useId, useRef, useState } from "react";
import { search as searchIcon, type IconSize } from "@acme/icons";
import { FieldInput, fieldSizes, setInputValue, type FieldSize, useMergedRef } from "./field-input";
import {
  FieldMessage,
  fieldBoxWithin,
  keepFocus,
  pickMessage,
  joinIds,
} from "./field-message";
import { Icon } from "./icon";
import { HighlightMatch, listBase, listPlacement, listSizes, optionBase } from "./select-popup";

export type SearchBarSize = "xlarge" | "large" | "medium" | "small";
/** `line`은 흰 배경 + 테두리, `fill`은 평소 회색 배경에 테두리가 없는 박스(포커스·오류는 line과 같다). */
export type SearchBarAppearance = "line" | "fill";

export interface SearchBarProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size" | "type"> {
  /** 여백, 정렬 같은 레이아웃용이다. 크기와 색은 props로 바꾼다. 클래스 충돌은 정리하지 않아 같은 속성은 덮어쓸 수 없다. */
  className?: string;
  /** xlarge는 박스 없이 밑줄만 있는 형태로, 화면 상단(앱바 자리)에 쓴다. */
  size?: SearchBarSize;
  /** 박스 모양. 기본 `line`. Top app bar 안 검색창은 `fill`(medium). xlarge(밑줄형)에는 적용되지 않는다. */
  appearance?: SearchBarAppearance;
  /** 라벨이 없으므로 스크린리더가 읽을 이름이 필수다(예: "상품 검색"). */
  "aria-label": string;
  /** 검색 버튼(돋보기), Enter, 제안 항목 선택에서 검색어와 함께 호출된다. */
  onSearch?: (query: string) => void;
  /**
   * 입력 아래에 보여줄 검색 제안(최근 검색어, 자동완성 등). 거르고, 중복을 없애고, 개수를 줄이는 것(수십 개 이내)은
   * 쓰는 쪽이 한다.
   * 비어 있으면 목록을 열지 않는다.
   */
  suggestions?: string[];
  /** 파란 안내 메시지. 오류나 완료 메시지가 있으면 그것이 대신 표시된다. */
  info?: string;
  /** 오류 메시지. 있으면 오류 상태(빨간 테두리)가 된다. */
  error?: string;
  /** 완료 메시지(초록). */
  success?: string;
}

// 값은 Figma PDS_v2 Search Bar 기준. large/medium/small은 TextField와 같은 박스(높이, radius, 글자, 상태)이고
// 오른쪽 끝에 검색 아이콘(24/24/20/18)이 있다. xlarge는 높이 64, 하단 테두리만 있는 밑줄형이다.
// Figma 정의가 없어 정한 것:
// - 돋보기는 검색 버튼이다(Enter와 같음). 입력은 type="text" + enterKeyHint="search"(모바일 키보드 검색 키).
//   Enter는 기본 동작을 막아 감싼 form이 제출되지 않는다(검색은 onSearch로 처리).
// - 지우기 버튼은 TextField 규칙(값이 있고 포커스일 때)과 크기를 따른다. xlarge는 large와 같다.
// - 제안 목록은 Select 드롭다운 모양을 빌린다. 포커스하거나 입력하면 열리고, 화살표로 고르고 Enter/클릭이면
//   그 검색어를 넣고 검색한다. Esc, 검색(돋보기, Enter), blur에서 닫힌다.
// - 제안 항목에서 입력한 글자와 처음 일치하는 부분(대소문자 무시, 위치 무관)은 primary 색으로 칠한다.
// - 한글 조합 중에 제안이 잠깐 비면 직전 제안을 유지해 목록이 깜빡이지 않게 한다.
// - disabled는 TextField와 같은 잠금 모양이다.

// 밑줄형(xlarge) 상태. 2px로 보이는 상태는 아래쪽 안쪽 그림자 1px을 더한다.
const underlineFocusWithin =
  "border-input-border bg-input-surface focus-within:border-input-border-active " +
  "focus-within:shadow-[inset_0_-1px_0_0_var(--color-input-border-active)]";
const underlineError =
  "border-input-border-error bg-input-surface shadow-[inset_0_-1px_0_0_var(--color-input-border-error)]";
const underlineLocked = "border-input-border-disabled bg-input-surface-disabled";

function underlineBox(locked: boolean, invalid: boolean): string {
  if (locked) return underlineLocked;
  if (invalid) return underlineError;
  return underlineFocusWithin;
}

export const SearchBar = forwardRef<HTMLInputElement, SearchBarProps>(function SearchBar(
  {
    className,
    size = "large",
    appearance = "line",
    onSearch,
    suggestions,
    info,
    error,
    success,
    id,
    placeholder = "검색어를 입력해주세요.",
    disabled,
    readOnly,
    onChange,
    onKeyDown,
    onFocus,
    onBlur,
    onCompositionStart,
    onCompositionEnd,
    "aria-describedby": describedByProp,
    ...other
  },
  ref,
): React.JSX.Element {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const listId = `${inputId}-list`;
  const messageId = `${inputId}-message`;
  const optionId = (index: number): string => `${inputId}-option-${index}`;
  const fieldSize = size === "xlarge" ? "large" : size;
  const locked = Boolean(disabled || readOnly);
  const underline = size === "xlarge";

  // 검색 버튼과 제안 선택에서 입력값을 읽고 바꾸기 위해 소비자 ref와 함께 채운다.
  const inputRef = useRef<HTMLInputElement | null>(null);
  const setRef = useMergedRef(inputRef, ref);

  // 제안 항목에서 입력한 부분을 칠하려고 현재 글자를 따라간다. 제어 컴포넌트면 value를 쓴다.
  const [typed, setTyped] = useState(other.defaultValue === undefined ? "" : String(other.defaultValue));
  const text = other.value === undefined ? typed : String(other.value);

  // 목록을 열어도 되는 상태. 포커스, 입력에서 열고 blur, Esc, 검색에서 닫는다.
  const [expanded, setExpanded] = useState(false);
  const [active, setActive] = useState(-1);
  // suggestions를 넘기면 목록이 비어도 combobox로 둔다(입력 중 역할이 바뀌지 않게).
  const combobox = suggestions !== undefined;
  // 한글처럼 글자를 조합하는 동안(ㅋ→카)에는 중간 글자로 거른 제안이 잠깐 비어 목록이 닫혔다 열린다.
  // 조합 중에 제안이 비면 직전 제안을 그대로 보여주고, 조합이 끝나면 넘긴 제안을 따른다.
  const [composing, setComposing] = useState(false);
  const lastOptions = useRef<string[]>([]);
  const given = suggestions ?? [];
  const options = composing && given.length === 0 ? lastOptions.current : given;
  useEffect(() => {
    if (suggestions && suggestions.length > 0) lastOptions.current = suggestions;
  }, [suggestions]);
  const open = expanded && !locked && options.length > 0;
  const list = listSizes[fieldSize];

  const setOpen = (next: boolean): void => {
    setExpanded(next);
    setActive(-1);
  };

  const search = (query: string): void => {
    setOpen(false);
    onSearch?.(query);
  };

  // 제안을 고르면 입력값을 바꾸고(onChange가 불린다) 검색한다.
  const choose = (query: string): void => {
    if (inputRef.current) setInputValue(inputRef.current, query);
    search(query);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>): void => {
    onKeyDown?.(event);
    if (event.defaultPrevented || event.nativeEvent.isComposing) return;
    if (open && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
      event.preventDefault();
      const next =
        event.key === "ArrowDown"
          ? Math.min(active + 1, options.length - 1)
          : Math.max(active - 1, -1);
      setActive(next);
      if (next >= 0) document.getElementById(optionId(next))?.scrollIntoView({ block: "nearest" });
    } else if (event.key === "Enter") {
      event.preventDefault();
      const picked = open && active >= 0 ? options[active] : undefined;
      if (picked !== undefined) choose(picked);
      else search(event.currentTarget.value);
    } else if (event.key === "Escape" && open) {
      // Modal 안에서도 Modal이 함께 닫히지 않게 한다.
      event.preventDefault();
      setOpen(false);
    }
  };

  const message = pickMessage(info, error, success, "info");
  // 박스 상태(밑줄형 제외). fill은 TextField full Type=fill과 같은 모양이다.
  const boxState = fieldBoxWithin(locked, Boolean(error), appearance === "fill");

  return (
    <div
      className={["flex flex-col", underline ? "gap-3" : "gap-2", className]
        .filter(Boolean)
        .join(" ")}
      role="search"
    >
      <div className="relative">
        <div
          className={[
            "group/box flex items-center gap-2 px-4",
            underline ? "border-b" : "border",
            underline ? "h-16" : fieldSizes[fieldSize].box,
            underline ? underlineBox(locked, Boolean(error)) : boxState,
            // 열린 목록이 박스 아래로 2px 겹칠 때 박스 테두리가 위에 보이게 한다.
            open ? "relative z-20" : "",
          ]
            .filter(Boolean)
            .join(" ")}
        >
          <FieldInput
            aria-activedescendant={open && active >= 0 ? optionId(active) : undefined}
            aria-autocomplete={combobox ? "list" : undefined}
            aria-controls={open ? listId : undefined}
            aria-describedby={joinIds(describedByProp, message && messageId)}
            aria-expanded={combobox ? open : undefined}
            disabled={disabled}
            enterKeyHint="search"
            id={inputId}
            invalid={Boolean(error)}
            onBlur={(event) => {
              setOpen(false);
              onBlur?.(event);
            }}
            onChange={(event) => {
              setTyped(event.target.value);
              setOpen(true);
              onChange?.(event);
            }}
            onCompositionEnd={(event) => {
              setComposing(false);
              onCompositionEnd?.(event);
            }}
            onCompositionStart={(event) => {
              setComposing(true);
              onCompositionStart?.(event);
            }}
            onFocus={(event) => {
              setOpen(true);
              onFocus?.(event);
            }}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            readOnly={readOnly}
            ref={setRef}
            role={combobox ? "combobox" : undefined}
            size={fieldSize}
            type="text"
            {...other}
          />
          <button
            aria-label="검색"
            className="flex shrink-0 cursor-pointer items-center justify-center text-icon-gray disabled:cursor-not-allowed disabled:text-icon-disabled-on"
            disabled={disabled}
            onClick={() => {
              search(inputRef.current?.value ?? "");
            }}
            type="button"
          >
            <Icon icon={searchIcon} size={searchIconSizes[fieldSize]} />
          </button>
        </div>
        {open ? (
          <ul
            aria-label="검색어 제안"
            className={`${listBase} ${listPlacement.below} ${list.list}`}
            id={listId}
            // 목록을 눌러도 입력 포커스를 유지해 blur로 닫히지 않게 한다.
            onMouseDown={keepFocus}
            role="listbox"
          >
            {options.map((suggestion, index) => (
              // 키보드는 입력(aria-activedescendant)이 처리한다.
              // eslint-disable-next-line jsx-a11y/click-events-have-key-events -- 위 설명 참고
              <li
                aria-selected={index === active}
                className={[
                  optionBase,
                  list.option,
                  "text-text-basic",
                  index === active ? "bg-action-neutral-hover" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                id={optionId(index)}
                key={suggestion}
                onClick={() => {
                  choose(suggestion);
                }}
                onPointerMove={(event) => {
                  if (event.pointerType === "mouse") setActive(index);
                }}
                role="option"
              >
                <span className="min-w-0 flex-1 truncate">
                  <HighlightMatch query={text} text={suggestion} />
                </span>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
      {message ? <FieldMessage id={messageId} kind={message.kind} text={message.text} /> : null}
    </div>
  );
});

SearchBar.displayName = "SearchBar";

// Figma icon/search. 24 원본을 줄여 쓴다(크기 20/18 그림은 24를 줄인 것과 같다). xlarge는 large와 같은 24.
const searchIconSizes: Record<FieldSize, IconSize> = {
  large: 24,
  medium: 20,
  small: 18,
};
