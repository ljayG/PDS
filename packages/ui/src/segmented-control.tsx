"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";

export type SegmentedControlType = "block" | "inline";

export interface SegmentedControlOption {
  value: string;
  label: string;
  disabled?: boolean;
}

interface SegmentedControlBaseProps {
  /** 2~4개를 권장한다(Figma 가이드). 많으면 Select나 Tabs를 쓴다. */
  options: SegmentedControlOption[];
  /** 선택된 값(제어 컴포넌트). 생략하면 `defaultValue`로 시작해 내부에서 관리한다. */
  value?: string;
  defaultValue?: string;
  /** 선택한 값을 받는다(이벤트가 아니라 값). */
  onChange?: (value: string) => void;
  /** `block`은 부모 폭을 채우고 항목 폭이 같다. `inline`은 항목이 글자 폭만큼이다. */
  type?: SegmentedControlType;
  /** 전체를 비활성화한다. 항목 하나만 막으려면 option의 `disabled`를 쓴다. */
  disabled?: boolean;
  /** 네이티브 radio의 name. 생략하면 자동으로 만든다. form으로 보낼 때 준다. */
  name?: string;
  /** 여백, 정렬 같은 레이아웃용이다. 크기와 색은 props로 바꾼다. */
  className?: string;
}

/** 그룹 이름이 필요해 `aria-label` 또는 `aria-labelledby`가 필수다. */
export type SegmentedControlProps = SegmentedControlBaseProps &
  ({ "aria-label": string } | { "aria-labelledby": string });

// 값은 Figma PDS_v2 Segmented Control(11431:35934) 기준. 컨테이너 padding 4, 항목 gap 4, 배경 surface-neutral-subtler.
// 항목은 투명한 네이티브 radio를 항목 전체에 겹쳐 둔다(Chip과 같은 방식). 한 개 선택과 방향키 이동은 브라우저가 처리하고,
// 브라우저 기본 포커스 링이 항목 모서리를 따라 그려진다.
// Figma 정의가 없어 정한 것:
// - 흰 선택 표시는 항목과 별도 요소로 두고 선택한 항목 위치로 미끄러지듯 옮긴다(0.2초, 동작 줄이기 설정이면 즉시).
// - hover는 없고(배경이 hover 색과 같아 보이지 않는다), 선택 안 된 항목을 누르는 동안만 pressed 배경.
// - 컨테이너는 Figma의 overflow clip을 따르지 않는다(포커스 링이 잘리지 않게). 선택 표시 그림자는 padding 안에 든다.
const types: Record<
  SegmentedControlType,
  { box: string; item: string; radius: string; text: string }
> = {
  block: {
    box: "flex w-full rounded-large",
    item: "h-10 flex-1",
    radius: "rounded-medium",
    text: "text-label-medium",
  },
  inline: {
    box: "inline-flex rounded-medium",
    item: "h-8 shrink-0",
    radius: "rounded-small",
    text: "text-label-small",
  },
};

function textColor(checked: boolean, disabled: boolean): string {
  if (disabled) return "text-text-disabled";
  return checked ? "font-semibold text-text-basic" : "text-text-subtle";
}

/** 2~4개의 상호 배타적인 옵션 중 하나를 고른다. 한 화면 안에서 보기 방식이나 필터를 바꿀 때 쓴다(콘텐츠 전환은 Tabs). */
export function SegmentedControl({
  options,
  value,
  defaultValue,
  onChange,
  type = "block",
  disabled = false,
  name,
  className,
  ...aria
}: SegmentedControlProps): React.JSX.Element {
  const generatedName = useId();
  const [innerValue, setInnerValue] = useState(defaultValue);
  const current = value ?? innerValue;
  const style = types[type];

  const boxRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLLabelElement | null)[]>([]);
  // 선택 표시는 잰 값이 생길 때 처음 마운트되므로 처음에는 전환 없이 그 자리에 그려진다.
  const [indicator, setIndicator] = useState<{ left: number; width: number } | null>(null);

  const selectedIndex = options.findIndex((option) => option.value === current);

  const measure = (): void => {
    const item = itemRefs.current[selectedIndex];
    const next = item ? { left: item.offsetLeft, width: item.offsetWidth } : null;
    setIndicator((prev) =>
      prev?.left === next?.left && prev?.width === next?.width ? prev : next,
    );
  };
  const measureRef = useRef(measure);
  measureRef.current = measure;

  // 선택이나 항목이 바뀌면 다시 잰다(inline은 선택 글자가 굵어져 폭이 바뀐다).
  useLayoutEffect(() => {
    measureRef.current();
  }, [selectedIndex, options, type]);

  // 부모 폭이 바뀌면(block) 다시 잰다.
  useLayoutEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const observer = new ResizeObserver(() => {
      measureRef.current();
    });
    observer.observe(box);
    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <div
      className={[
        "relative gap-1 bg-surface-neutral-subtler p-1",
        style.box,
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      ref={boxRef}
      role="radiogroup"
      {...aria}
    >
      {indicator ? (
        <span
          aria-hidden="true"
          className={[
            "pointer-events-none absolute inset-y-1 bg-action-default shadow-segmented",
            "transition-[left,width] duration-200 motion-reduce:transition-none",
            style.radius,
          ].join(" ")}
          style={{ left: indicator.left, width: indicator.width }}
        />
      ) : null}
      {options.map((option, index) => {
        const checked = option.value === current;
        const itemDisabled = disabled || Boolean(option.disabled);
        return (
          <label
            className={[
              "relative flex min-w-12 items-center justify-center px-2",
              style.item,
              style.text,
            ].join(" ")}
            key={option.value}
            ref={(element) => {
              itemRefs.current[index] = element;
            }}
          >
            <input
              checked={checked}
              className={[
                "absolute inset-0 cursor-pointer appearance-none transition-colors duration-200",
                "enabled:active:not-checked:bg-action-neutral-pressed disabled:cursor-not-allowed",
                style.radius,
              ].join(" ")}
              disabled={itemDisabled}
              name={name ?? generatedName}
              onChange={() => {
                if (value === undefined) setInnerValue(option.value);
                onChange?.(option.value);
              }}
              type="radio"
              value={option.value}
            />
            <span
              className={[
                "pointer-events-none relative whitespace-nowrap transition-colors duration-200",
                textColor(checked, itemDisabled),
              ].join(" ")}
            >
              {option.label}
            </span>
          </label>
        );
      })}
    </div>
  );
}
