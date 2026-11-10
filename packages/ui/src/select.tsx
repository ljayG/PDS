"use client";

import { forwardRef, useEffect, useId, useRef, useState } from "react";
import { BottomSheet } from "./bottom-sheet";
import {
  FieldMessage,
  fieldBox,
  fieldBoxFocusWithin,
  pickMessage,
} from "./field-message";

export type SelectSize = "large" | "medium" | "small";

export interface SelectOption {
  value: string;
  label: string;
}

interface SelectBaseProps {
  /** 여백, 정렬 같은 레이아웃용이다. 크기와 색은 props로 바꾼다. 클래스 충돌은 정리하지 않아 같은 속성은 덮어쓸 수 없다. */
  className?: string;
  options: SelectOption[];
  /** 선택된 값(제어 컴포넌트). 생략하면 `defaultValue`로 시작해 내부에서 관리한다. */
  value?: string;
  defaultValue?: string;
  /** 선택한 값을 받는다(이벤트가 아니라 값). 같은 값을 다시 고르면 호출하지 않는다. */
  onChange?: (value: string) => void;
  /** 선택 전 표시 문구. */
  placeholder?: string;
  size?: SelectSize;
  /** 입력 안내. 오류나 완료 메시지가 있으면 그것이 대신 표시된다. */
  hint?: string;
  /** 오류 메시지. 있으면 오류 상태(빨간 테두리)가 된다. 힌트보다 우선한다. */
  error?: string;
  /** 완료 메시지. 있으면 완료 상태(초록 메시지)가 된다. */
  success?: string;
  disabled?: boolean;
  readOnly?: boolean;
  id?: string;
  /**
   * 모바일(md 미만)에서 목록을 여는 방식. 기본은 바텀시트(제목은 `label`), `dropdown`이면 PC처럼 트리거 아래에 연다.
   * PC(md 이상)는 항상 드롭다운이다.
   */
  mobileType?: "bottomSheet" | "dropdown";
}

/**
 * 라벨(`label`)과 함께 쓰거나, 라벨 없이 쓸 수 있다.
 * 라벨이 없으면 스크린리더가 읽을 이름이 필요하므로 `aria-label` 또는 `aria-labelledby`가 필수다.
 *
 * 드롭다운 목록은 트리거 아래에 absolute로 붙는다. overflow가 막힌 부모(Modal 패널 등) 안에서는
 * 목록이 잘리거나 부모에 스크롤이 생길 수 있고, 아래 공간이 부족해도 위로 뒤집지 않는다.
 */
export type SelectProps = SelectBaseProps &
  (
    | { label: React.ReactNode }
    | ({ label?: undefined } & (
        | { "aria-label": string }
        | { "aria-labelledby": string }
      ))
  );

// 값은 Figma PDS_v2 Select_box 기준. 트리거는 TextField와 같은 크기, 색, 상태 규칙을 쓴다.
// 목록은 그림자 shadow2(= shadow-floating)이고 트리거와 2px 겹친다. 선택 항목은 보라색 굵은 글자와 오른쪽 체크.
// Figma 정의가 없어 정한 것:
// - 목록은 항목 5개 높이까지 보이고 넘치면 스크롤된다(max-h = 항목 x 5 + padding 16 + 테두리 2).
// - 선택값이 있는 트리거 글자색은 text-basic.
// - 바텀시트 항목은 터치 영역을 위해 크기와 관계없이 large를 쓴다. 항목을 누르면 바로 적용하고 닫는다.
// - Figma의 왼쪽 이미지 슬롯, 비활성 항목, 검색은 1차에서 제외했다.
const sizes: Record<
  SelectSize,
  { box: string; text: string; chevron: string; list: string; option: string; check: string }
> = {
  large: {
    box: "h-14 rounded-xlarge",
    text: "text-label-large",
    chevron: "size-5",
    list: "max-h-74.5",
    option: "h-14 p-3 rounded-large text-label-large",
    check: "size-6",
  },
  medium: {
    box: "h-12 rounded-large",
    text: "text-label-medium",
    chevron: "size-4.5",
    list: "max-h-64.5",
    option: "h-12 px-3 py-2.5 rounded-medium text-label-medium",
    check: "size-5",
  },
  small: {
    box: "h-10 rounded-medium",
    text: "text-label-small",
    chevron: "size-4",
    list: "max-h-54.5",
    option: "h-10 px-3 py-2 rounded-medium text-label-small",
    check: "size-4",
  },
};

const listBase =
  "absolute inset-x-0 top-full z-10 -mt-0.5 flex flex-col overflow-y-auto rounded-xlarge border " +
  "border-border-neutral-light bg-surface-elevated-03 p-2 shadow-floating";

const optionBase =
  "flex shrink-0 cursor-pointer items-center gap-2 active:bg-action-neutral-pressed";

// Tailwind md 브레이크포인트. 이보다 넓으면 PC로 보고 드롭다운을 연다.
const desktopQuery = "(min-width: 48rem)";

// 열린 드롭다운에서 목록 안을 눌러도(항목, 여백, 스크롤바) 트리거 포커스를 유지해 blur로 닫히지 않게 한다.
const keepFocus = (event: React.MouseEvent): void => {
  event.preventDefault();
};

type Mode = "dropdown" | "sheet" | null;

export const Select = forwardRef<HTMLButtonElement, SelectProps>(function Select(
  {
    className,
    options,
    value,
    defaultValue,
    onChange,
    placeholder = "선택해주세요.",
    size = "large",
    label,
    hint,
    error,
    success,
    disabled,
    readOnly,
    id,
    mobileType = "bottomSheet",
    ...aria
  },
  ref,
): React.JSX.Element {
  const style = sizes[size];
  const generatedId = useId();
  const buttonId = id ?? generatedId;
  const labelId = `${buttonId}-label`;
  const listId = `${buttonId}-list`;
  const messageId = `${buttonId}-message`;
  const optionId = (index: number): string => `${buttonId}-option-${index}`;

  const [innerValue, setInnerValue] = useState(defaultValue);
  const selected = value !== undefined ? value : innerValue;
  const selectedIndex = options.findIndex((option) => option.value === selected);
  const selectedOption = selectedIndex >= 0 ? options[selectedIndex] : undefined;

  const [mode, setMode] = useState<Mode>(null);
  const [active, setActive] = useState(0);
  // 막 열었을 때 선택 항목이 보이게 스크롤한다(마우스 hover로 활성 항목이 바뀔 때는 스크롤하지 않는다).
  const scrollToActive = useRef(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const locked = Boolean(disabled || readOnly);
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

  const message = pickMessage(hint, error, success);
  const ariaLabelledBy = "aria-labelledby" in aria ? aria["aria-labelledby"] : undefined;
  const nameProps = {
    "aria-label": "aria-label" in aria ? aria["aria-label"] : undefined,
    "aria-labelledby": label ? labelId : ariaLabelledBy,
  };

  let textColor = "text-text-basic";
  let cursor = "cursor-pointer";
  if (disabled) {
    textColor = "text-text-disabled-on";
    cursor = "cursor-not-allowed";
  } else if (readOnly) {
    textColor = "text-text-subtle";
    cursor = "cursor-default";
  } else if (!selectedOption) {
    textColor = "text-text-disabled";
  }

  // 드롭다운 항목은 트리거가 포커스를 가진 채 aria-activedescendant로 가리키고(마우스는 hover로 이동),
  // 시트 항목은 각각 Tab으로 이동해 Enter/Space로 고른다.
  const renderOption = (option: SelectOption, index: number, inSheet: boolean): React.JSX.Element => {
    const isSelected = index === selectedIndex;
    const { option: row, check } = sizes[inSheet ? "large" : size];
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
          {isSelected ? <CheckIcon size={inSheet ? "large" : size} /> : null}
        </span>
      </li>
    );
  };

  return (
    <div
      className={["flex flex-col gap-2", className].filter(Boolean).join(" ")}
      ref={wrapperRef}
    >
      {label ? (
        // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- 포커스 유지용 mousedown이고 클릭 동작은 그대로다
        <label
          className="text-label-small text-text-subtle"
          htmlFor={buttonId}
          id={labelId}
          // 열린 상태에서 라벨을 눌러도 blur로 닫혔다가 다시 열리지 않게 한다.
          onMouseDown={keepFocus}
        >
          {label}
        </label>
      ) : null}
      <div className="relative">
        <div
          className={[
            "flex overflow-hidden border",
            style.box,
            fieldBox(locked, Boolean(error), fieldBoxFocusWithin),
            // 열린 목록이 트리거 아래로 2px 겹칠 때 트리거 테두리가 위에 보이게 한다.
            mode === "dropdown" ? "relative z-20" : "",
          ].join(" ")}
        >
          <button
            aria-activedescendant={activeId}
            aria-controls={mode === "dropdown" ? listId : undefined}
            aria-describedby={message ? messageId : undefined}
            aria-expanded={mode !== null}
            aria-haspopup="listbox"
            aria-invalid={error ? true : undefined}
            aria-readonly={readOnly || undefined}
            className={[
              "flex min-w-0 flex-1 items-center gap-2 px-4 text-left outline-none",
              cursor,
              style.text,
            ].join(" ")}
            disabled={disabled}
            id={buttonId}
            // 드롭다운만 닫는다. 바텀시트는 열리면서 포커스를 가져가므로 여기서 닫으면 안 된다.
            onBlur={() => {
              if (mode === "dropdown") close();
            }}
            onClick={(event) => {
              // 클릭으로 포커스가 가지 않는 브라우저(Safari 등)에서도 키보드 조작이 되게 한다.
              event.currentTarget.focus();
              if (mode === "dropdown") close();
              else open();
            }}
            onKeyDown={onKeyDown}
            ref={ref}
            role="combobox"
            type="button"
            {...nameProps}
          >
            <span className={`min-w-0 flex-1 truncate ${textColor}`}>
              {selectedOption ? selectedOption.label : placeholder}
            </span>
            <ChevronIcon
              className={`${style.chevron} ${locked ? "text-icon-disabled-on" : "text-icon-gray"}`}
              size={size}
            />
          </button>
        </div>
        {mode === "dropdown" ? (
          <ul
            className={`${listBase} ${style.list}`}
            id={listId}
            onMouseDown={keepFocus}
            role="listbox"
            {...nameProps}
          >
            {options.map((option, index) => renderOption(option, index, false))}
          </ul>
        ) : null}
      </div>
      {message ? (
        <FieldMessage id={messageId} kind={message.kind} text={message.text} />
      ) : null}
      {mobileType === "bottomSheet" ? (
        <BottomSheet
          onClose={close}
          open={mode === "sheet"}
          title={label ?? nameProps["aria-label"] ?? placeholder}
        >
          <ul role="listbox" {...nameProps}>
            {options.map((option, index) => renderOption(option, index, true))}
          </ul>
        </BottomSheet>
      ) : null}
    </div>
  );
});

Select.displayName = "Select";

// Figma icon/chevron-down. 크기별 원본(20/18/16)을 그대로 쓴다. 열려도 회전하지 않는다(Figma 기준).
const chevronPaths: Record<SelectSize, { viewBox: string; d: string }> = {
  large: {
    viewBox: "0 0 20 20",
    d: "M14.7021 7.02067C14.9666 6.76481 15.3885 6.77189 15.6445 7.03613C15.9006 7.30068 15.8944 7.72326 15.6299 7.97933L10.4639 12.9793C10.2054 13.2295 9.79462 13.2294 9.53613 12.9793L4.3693 7.97933L4.32292 7.92887C4.10527 7.67056 4.11386 7.28411 4.35384 7.03613C4.59394 6.78803 4.98045 6.76651 5.24577 6.97591L5.29704 7.02067L9.99919 11.5715L14.7021 7.02067Z",
  },
  medium: {
    viewBox: "0 0 18 18",
    d: "M13.2319 6.3186C13.47 6.08833 13.8496 6.09471 14.0801 6.33252C14.3105 6.57061 14.305 6.95093 14.0669 7.1814L9.41748 11.6814C9.18489 11.9065 8.81516 11.9065 8.58252 11.6814L3.93237 7.1814L3.89062 7.13599C3.69474 6.90351 3.70248 6.5557 3.91846 6.33252C4.13454 6.10923 4.4824 6.08986 4.72119 6.27832L4.76733 6.3186L8.99927 10.4143L13.2319 6.3186Z",
  },
  small: {
    viewBox: "0 0 16 16",
    d: "M11.7617 5.61654C11.9733 5.41185 12.3108 5.41752 12.5156 5.62891C12.7205 5.84054 12.7155 6.17861 12.5039 6.38346L8.37109 10.3835C8.16434 10.5836 7.8357 10.5835 7.62891 10.3835L3.49544 6.38346L3.45833 6.3431C3.28422 6.13645 3.29109 5.82729 3.48307 5.62891C3.67515 5.43043 3.98436 5.41321 4.19661 5.58073L4.23763 5.61654L7.99935 9.25716L11.7617 5.61654Z",
  },
};

function ChevronIcon({
  size,
  className,
}: {
  size: SelectSize;
  className: string;
}): React.JSX.Element {
  const { viewBox, d } = chevronPaths[size];
  return (
    <svg aria-hidden="true" className={`shrink-0 ${className}`} fill="none" viewBox={viewBox}>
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
