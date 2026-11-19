"use client";

import { createContext, forwardRef, useContext, useId, useState } from "react";

export type ChipSize = "large" | "medium" | "small";
/** single 칩의 선택 표시. `border`는 검정 테두리와 글자색, `check`는 multi처럼 체크와 보라색 배경. */
export type ChipIndicator = "border" | "check";
export type ChipCardLayout = "grid" | "list";

interface ChipGroupBaseProps {
  children: React.ReactNode;
  /** 여백, 정렬 같은 레이아웃용이다. 기본은 줄바꿈되는 가로 배치(`flex flex-wrap gap-2`)라 display, gap은 덮어쓸 수 없다. */
  className?: string;
  /** 칩(Chip) 크기. 카드(ChipCard)에는 적용되지 않는다. */
  size?: ChipSize;
  /** single일 때 선택 표시 방식. multi는 항상 체크로 표시한다. */
  indicator?: ChipIndicator;
  /** 그룹 안의 칩을 모두 비활성으로 만든다. */
  disabled?: boolean;
  /** 네이티브 input(radio, checkbox)의 name. 생략하면 자동으로 만든다. form으로 보낼 때 준다. */
  name?: string;
}

type ChipGroupSelection =
  | {
      /** single은 하나만 선택(라디오), multi는 여러 개 선택(체크박스). */
      type: "single";
      /** 선택된 값(제어). 생략하면 `defaultValue`로 시작해 내부에서 관리한다. */
      value?: string;
      defaultValue?: string;
      /** 새로 선택한 값을 받는다. 이미 선택된 칩을 다시 누르면 호출하지 않는다. */
      onChange?: (value: string) => void;
    }
  | {
      type: "multi";
      value?: string[];
      defaultValue?: string[];
      /** 바뀐 선택 값 배열을 받는다. 순서는 선택한 순서다. */
      onChange?: (value: string[]) => void;
    };

/**
 * 선택형 칩(Chip, ChipCard)을 묶고 선택 값을 관리한다.
 * single은 radiogroup(방향키로 이동, 선택은 브라우저 기본 동작), multi는 group이다.
 * 그룹 이름을 스크린리더가 읽도록 `aria-label` 또는 `aria-labelledby`가 필수다.
 */
export type ChipGroupProps = ChipGroupBaseProps &
  ChipGroupSelection &
  ({ "aria-label": string } | { "aria-labelledby": string });

interface ChipGroupContextValue {
  multi: boolean;
  name: string;
  size: ChipSize;
  indicator: ChipIndicator;
  disabled: boolean;
  isSelected: (value: string) => boolean;
  toggle: (value: string) => void;
}

const ChipGroupContext = createContext<ChipGroupContextValue | null>(null);

function useChipGroup(component: string): ChipGroupContextValue {
  const group = useContext(ChipGroupContext);
  if (!group) throw new Error(`${component}는 ChipGroup 안에서 써야 한다.`);
  return group;
}

const toArray = (value: string | string[] | undefined): string[] => {
  if (value === undefined) return [];
  return Array.isArray(value) ? value : [value];
};

export function ChipGroup(props: ChipGroupProps): React.JSX.Element {
  const { children, className, size = "large", indicator = "border", disabled = false } = props;
  const multi = props.type === "multi";
  const generatedName = useId();
  const name = props.name ?? generatedName;
  const [inner, setInner] = useState<string[]>(() => toArray(props.defaultValue));
  const selected = props.value === undefined ? inner : toArray(props.value);

  const toggle = (value: string): void => {
    if (props.type === "multi") {
      const next = selected.some((item) => item === value)
        ? selected.filter((item) => item !== value)
        : [...selected, value];
      if (props.value === undefined) setInner(next);
      props.onChange?.(next);
      return;
    }
    if (selected[0] === value) return;
    if (props.value === undefined) setInner([value]);
    props.onChange?.(value);
  };

  const ariaLabel = "aria-label" in props ? props["aria-label"] : undefined;
  const ariaLabelledBy = "aria-labelledby" in props ? props["aria-labelledby"] : undefined;

  return (
    <ChipGroupContext.Provider
      value={{
        multi,
        name,
        size,
        indicator,
        disabled,
        isSelected: (value) => selected.some((item) => item === value),
        toggle,
      }}
    >
      <div
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        className={["flex flex-wrap gap-2", className].filter(Boolean).join(" ")}
        role={multi ? "group" : "radiogroup"}
      >
        {children}
      </div>
    </ChipGroupContext.Provider>
  );
}

// 체크 표시. 선택 안 됨은 연한 회색, 선택됨은 보라색(Checkbox의 check 형태와 같은 색).
// 경로는 Checkbox medium(check)의 선택 전/후 경로를 쓰고, 선 굵기는 크기별 실제 px로 둔다(non-scaling-stroke).
// 작은 크기에서 선이 같이 줄어 얇고 흐려지지 않게 하려는 것이다.
// Figma는 선택된 채로 비활성인 상태가 없어, 비활성은 선택 여부와 관계없이 연한 회색으로 둔다.
type CheckMarkSize = 14 | 16 | 18 | 20;

const checkMarkSizes: Record<CheckMarkSize, { svg: string; off: number; on: number }> = {
  14: { svg: "size-3.5", off: 1.75, on: 2.1 },
  16: { svg: "size-4", off: 2, on: 2.4 },
  18: { svg: "size-4.5", off: 2.1, on: 2.5 },
  20: { svg: "size-5", off: 2.2, on: 2.6 },
};

function CheckMark({
  checked,
  disabled,
  size,
}: {
  checked: boolean;
  disabled: boolean;
  size: CheckMarkSize;
}): React.JSX.Element {
  const style = checkMarkSizes[size];
  // 연한 회색은 checkbox와 같은 토큰을 쓴다: 선택 안 됨은 input-border, 비활성은 element-disabled(둘 다 light gray-20).
  let color = checked ? "text-element-primary" : "text-input-border";
  if (disabled) color = "text-element-disabled";
  return (
    <svg
      aria-hidden="true"
      className={[
        "shrink-0 transition-colors duration-200",
        color,
        style.svg,
      ].join(" ")}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={checked ? style.on : style.off}
      viewBox="0 0 16 16"
    >
      <path
        d={checked ? "M14 3.2L6.8 13.2L1.6 8.8" : "M14.4 2.8L7.2 12.8L2 8.4"}
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

// 칩과 카드는 투명한 네이티브 input(radio, checkbox)을 칩 전체에 겹쳐 둔다.
// 클릭, 키보드, 스크린리더는 input이 받고, 브라우저 기본 포커스 링이 칩 테두리를 따라 그려진다.
const inputBase =
  "absolute inset-0 cursor-pointer appearance-none disabled:cursor-not-allowed";

// Chip, ChipCard가 같이 쓰는 input 속성. 그룹 종류에 따라 radio, checkbox가 된다.
function groupInputProps(
  group: ChipGroupContextValue,
  value: string,
  checked: boolean,
  disabled: boolean,
): React.InputHTMLAttributes<HTMLInputElement> {
  return {
    checked,
    disabled,
    name: group.name,
    onChange: () => {
      group.toggle(value);
    },
    type: group.multi ? "checkbox" : "radio",
    value,
  };
}

// 값은 Figma PDS_v2 chip__unit(317:5069, 306:26726) 기준. 아이콘(체크, 슬롯)은 large 18, medium 16, small 14px.
// Figma 정의가 없어 정한 것:
// - 선택 안 된 칩의 hover, pressed는 chip__action 색(action-neutral-hover, pressed)을 쓴다.
// - single checked 테두리 1.2px은 대응하는 스케일이 없어 직접 적었다.
const chipBase =
  "relative inline-flex items-center justify-center whitespace-nowrap border transition-colors duration-200";

const chipSizes: Record<
  ChipSize,
  { box: string; radius: string; icon: string; check: CheckMarkSize }
> = {
  large: { box: "h-12 gap-1 px-3 text-label-medium", radius: "rounded-large", icon: "size-4.5", check: 18 },
  medium: { box: "h-10 gap-1 px-2.5 text-label-small", radius: "rounded-medium", icon: "size-4", check: 16 },
  small: { box: "h-8 gap-0.5 px-2 text-label-xsmall", radius: "rounded-small", icon: "size-3.5", check: 14 },
};

function chipTone(checked: boolean, disabled: boolean, check: boolean): string {
  if (disabled) return "border-border-disabled text-text-disabled";
  if (checked) {
    return check
      ? "border-border-primary bg-action-primary-selected text-text-primary"
      : "border-[1.2px] border-border-neutral-darker text-text-basic";
  }
  return [
    "border-border-neutral hover:bg-action-neutral-hover active:bg-action-neutral-pressed",
    check ? "text-text-basic" : "text-text-subtler",
  ].join(" ");
}

export interface ChipProps {
  /** 그룹 안에서 이 칩을 구분하는 값. */
  value: string;
  /** 라벨. */
  children: React.ReactNode;
  /** 라벨 오른쪽 아이콘(svg). 크기는 칩 크기에 맞춰지고 색은 글자색(currentColor)을 따른다. 장식용이라 스크린리더는 읽지 않는다. */
  icon?: React.ReactNode;
  /** 선택됐을 때 `icon` 대신 보여 줄 아이콘(예: 채워진 하트). 생략하면 선택돼도 `icon`을 그대로 쓴다. */
  checkedIcon?: React.ReactNode;
  disabled?: boolean;
  /** 여백, 정렬 같은 레이아웃용이다(예: 균등 분할은 `flex-1`). 크기와 색은 그룹 props로 바꾼다. */
  className?: string;
}

/** 라벨형 선택 칩(Figma chip__unit). ChipGroup 안에서 쓴다. 폭은 글자에 맞춘다. */
export const Chip = forwardRef<HTMLInputElement, ChipProps>(function Chip(
  { value, children, icon, checkedIcon, disabled: chipDisabled, className },
  ref,
): React.JSX.Element {
  const group = useChipGroup("Chip");
  const style = chipSizes[group.size];
  const checked = group.isSelected(value);
  const disabled = group.disabled || chipDisabled === true;
  const check = group.multi || group.indicator === "check";
  const shownIcon = checked && checkedIcon ? checkedIcon : icon;

  return (
    <label
      className={[chipBase, style.box, style.radius, chipTone(checked, disabled, check), className]
        .filter(Boolean)
        .join(" ")}
    >
      <input
        className={`${inputBase} ${style.radius}`}
        ref={ref}
        {...groupInputProps(group, value, checked, disabled)}
      />
      {check ? <CheckMark checked={checked} disabled={disabled} size={style.check} /> : null}
      <span>{children}</span>
      {shownIcon ? (
        <span aria-hidden="true" className={`inline-flex shrink-0 ${style.icon} [&>svg]:size-full`}>
          {shownIcon}
        </span>
      ) : null}
    </label>
  );
});

Chip.displayName = "Chip";

// 값은 Figma PDS_v2 chip__card(11159:41562) 기준. radius 16, 선택 테두리 1.4px(스케일이 없어 직접 적음).
// grid는 기본으로 남은 폭을 나눠 갖고(최소 100px, 390px 화면에 3개), list는 한 줄 전체를 쓴다(최소 240px).
// Figma 정의가 없어 정한 것: hover, pressed는 없고, 비활성은 Chip과 같은 회색 규칙을 쓴다. 선택 배경은 없다.
const cardBase = "relative rounded-max border transition-colors duration-200";

const cardLayouts: Record<ChipCardLayout, string> = {
  grid: "flex min-w-25 flex-1 flex-col gap-1 p-3",
  list: "flex w-full min-w-60 items-center gap-4 p-4",
};

function cardBorder(checked: boolean, disabled: boolean): string {
  if (disabled) return "border-border-disabled";
  return checked ? "border-[1.4px] border-border-primary" : "border-border-neutral-light";
}

export interface ChipCardProps {
  /** 그룹 안에서 이 카드를 구분하는 값. */
  value: string;
  /** 라벨. grid는 한 줄을 넘으면 말줄임한다. */
  children: React.ReactNode;
  /** 라벨 아래 보조 문구. list에서만 표시한다. */
  description?: React.ReactNode;
  /** 이미지 영역(img 등). grid 80x48px, list 36x36px에 꽉 차게 맞춰진다. */
  image?: React.ReactNode;
  layout?: ChipCardLayout;
  /** 체크 표시 여부(Figma `multi`). 끄면 선택은 테두리로만 보인다. */
  showCheck?: boolean;
  disabled?: boolean;
  /** 여백, 정렬 같은 레이아웃용이다. 크기와 색은 props로 바꾼다. */
  className?: string;
}

/** 이미지와 라벨을 담은 카드형 선택 칩(Figma chip__card). ChipGroup 안에서 쓴다. */
export const ChipCard = forwardRef<HTMLInputElement, ChipCardProps>(function ChipCard(
  {
    value,
    children,
    description,
    image,
    layout = "grid",
    showCheck = true,
    disabled: cardDisabled,
    className,
  },
  ref,
): React.JSX.Element {
  const group = useChipGroup("ChipCard");
  const checked = group.isSelected(value);
  const disabled = group.disabled || cardDisabled === true;
  const isGrid = layout === "grid";
  const labelColor = disabled ? "text-text-disabled" : "text-text-basic";

  return (
    <label
      className={[cardBase, cardLayouts[layout], cardBorder(checked, disabled), className]
        .filter(Boolean)
        .join(" ")}
    >
      <input
        className={`${inputBase} rounded-max`}
        ref={ref}
        {...groupInputProps(group, value, checked, disabled)}
      />
      {isGrid ? (
        <>
          {showCheck ? (
            <span className="flex justify-end">
              <CheckMark checked={checked} disabled={disabled} size={16} />
            </span>
          ) : null}
          <span className="flex flex-col items-center gap-3">
            {image ? (
              <span className="h-12 w-20 overflow-hidden [&>*]:size-full">{image}</span>
            ) : null}
            <span className={`w-full truncate text-center text-label-small ${labelColor}`}>
              {children}
            </span>
          </span>
        </>
      ) : (
        <>
          {image ? (
            <span className="size-9 shrink-0 overflow-hidden [&>*]:size-full">{image}</span>
          ) : null}
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className={`text-label-medium ${labelColor}`}>{children}</span>
            {description ? (
              <span
                className={`text-label-xsmall ${disabled ? "text-text-disabled" : "text-text-subtle"}`}
              >
                {description}
              </span>
            ) : null}
          </span>
          {showCheck ? <CheckMark checked={checked} disabled={disabled} size={20} /> : null}
        </>
      )}
    </label>
  );
});

ChipCard.displayName = "ChipCard";
