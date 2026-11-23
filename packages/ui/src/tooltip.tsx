"use client";

import { cloneElement, useEffect, useId, useRef, useState } from "react";
import type { IconData } from "@acme/icons";
import { floatingRoot, useFloating } from "./floating";
import type { FloatingAlign, FloatingPlacement, FloatingSide, FloatingTail } from "./floating";
import { Icon } from "./icon";

export type TooltipSide = FloatingSide;
export type TooltipAlign = FloatingAlign;
export type TooltipVariant = "dark" | "light";

export interface TooltipProps {
  /** 설명 글자. 보조 정보만 넣는다(중요한 정보는 툴팁에 두지 않는다, Figma 가이드). */
  content: string;
  /** 설명할 요소 하나. 포커스할 수 있는 요소(버튼, 링크, 입력)를 준다. 열린 동안 aria-describedby가 붙는다. */
  children: React.ReactElement<{ "aria-describedby"?: string }>;
  /** 요소의 어느 쪽에 띄울지. 기본 top. 그쪽 공간이 모자라면 반대쪽으로 뒤집는다. */
  side?: TooltipSide;
  /** 꼬리 위치. start/end는 꼬리가 툴팁 앞/끝 쪽에 붙는다. 기본 center. */
  align?: TooltipAlign;
  /** 색. 기본 dark. */
  variant?: TooltipVariant;
  /** 글자 왼쪽 아이콘(20px). */
  icon?: IconData;
  /** 요소를 감싸는 span(inline-flex)의 여백 같은 레이아웃용이다. */
  className?: string;
}

// 값은 Figma PDS_v2_leejw tooltip(3331:128231) 기준.
// 박스: 좌우 12, 위아래 8, 아이콘과 글자 사이 8, radius medium(10), 15px, 최대 폭 360. 그림자 shadow2(= shadow-floating)를 꼬리까지 drop-shadow로.
// dark: surface-inverse 배경 + text-basic-inverse, light: surface-elevated-03 + text-basic.
// 꼬리: Figma arrow SVG(밑변 12, 높이 8.4, 끝 둥근 삼각형)의 path를 그대로 쓰고 색만 배경 토큰으로 칠한다. 박스와 3px 겹친다.
// 꼬리 가운데는 start/end일 때 박스 끝에서 31px(위·아래), 15.5px(왼쪽·오른쪽). Figma의 꼬리 틀 62x9, 31x9의 가운데다.
// Figma 정의가 없어 정한 것(사용자 확인):
// - PC는 마우스를 올리거나 키보드 포커스로 열리고, 벗어나거나 포커스가 빠지면 닫힌다. 툴팁 위로 마우스를 옮겨도 닫히지 않는다.
//   터치는 탭으로 열고 바깥을 탭하면 닫힌다. Esc로도 닫힌다. 지연, 애니메이션은 없다.
// - 공간이 모자라면 반대쪽으로 뒤집고, 화면 밖으로 넘치면 가장자리 8px 안으로 밀며 꼬리는 계속 요소 가운데를 가리킨다.
// - 꼬리 끝과 요소 사이 4px(Figma 샘플은 1px, 6px로 제각각). 글자는 최대 폭에서 줄을 바꾼다. 이미지 슬롯 대신 아이콘을 쓴다.
// - Figma에 없는 left/right의 start·center 정렬도 같은 규칙으로 지원한다. Figma Arrow=left Direction=bottom의 꼬리(64x8)는 다른 꼬리와 같은 모양으로 통일했다.
// - top layer(popover)에 그려 overflow 부모에 잘리지 않는다. 열린 동안 스크롤해도 닫지 않고 요소를 따라간다
//   (포커스할 때 브라우저가 요소를 화면 안으로 스크롤하므로).
// 위치 계산(뒤집기, 가장자리 밀기, 다시 재기)은 Popover와 함께 쓰는 floating.ts에 있다.
const tooltipTail: FloatingTail = { insetVertical: 31, insetHorizontal: 15.5, length: 6, min: 15 };

const variants: Record<TooltipVariant, { box: string; tail: string }> = {
  dark: { box: "bg-surface-inverse text-text-basic-inverse", tail: "text-surface-inverse" },
  light: { box: "bg-surface-elevated-03 text-text-basic", tail: "text-surface-elevated-03" },
};

// 폭은 w-max + max-w라 놓인 위치와 관계없이 같다(오른쪽 끝에 있어도 남은 폭 때문에 일찍 줄바꿈하지 않는다).
const root =
  `${floatingRoot} w-max max-w-[min(22.5rem,calc(100vw-1rem))] ` +
  "[filter:drop-shadow(0_4px_8px_var(--color-alpha-shadow2))_drop-shadow(0_0_2px_var(--color-alpha-shadow1))]";
const box = "flex items-start gap-2 rounded-medium px-3 py-2 text-body-small [overflow-wrap:anywhere]";

/**
 * 요소에 대한 짧은 보충 설명을 말풍선으로 보여 준다(Figma tooltip).
 * PC는 마우스를 올리거나 포커스하면, 터치는 탭하면 열린다.
 */
export function Tooltip({
  content,
  children,
  side = "top",
  align = "center",
  variant = "dark",
  icon,
  className,
}: TooltipProps): React.JSX.Element {
  const id = useId();
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLSpanElement>(null);
  const tooltipRef = useRef<HTMLSpanElement>(null);
  // 열고 닫는 이벤트는 감싸는 span에 직접 단다. 툴팁도 DOM에서는 span 안이라, 툴팁 위의 마우스도 span 안으로 친다.
  useEffect(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    let timer: number | undefined;
    const show = (): void => {
      window.clearTimeout(timer);
      setOpen(true);
    };
    const hide = (): void => {
      window.clearTimeout(timer);
      setOpen(false);
    };
    const onEnter = (event: PointerEvent): void => {
      if (event.pointerType === "mouse") show();
    };
    // 요소에서 툴팁으로 마우스를 옮기는 사이(꼬리와 간격)에 닫히지 않게 조금 기다린다.
    const onLeave = (event: PointerEvent): void => {
      if (event.pointerType !== "mouse") return;
      window.clearTimeout(timer);
      timer = window.setTimeout(hide, 100);
    };
    trigger.addEventListener("pointerenter", onEnter);
    trigger.addEventListener("pointerleave", onLeave);
    trigger.addEventListener("focusin", show);
    trigger.addEventListener("focusout", hide);
    trigger.addEventListener("click", show);
    return () => {
      window.clearTimeout(timer);
      trigger.removeEventListener("pointerenter", onEnter);
      trigger.removeEventListener("pointerleave", onLeave);
      trigger.removeEventListener("focusin", show);
      trigger.removeEventListener("focusout", hide);
      trigger.removeEventListener("click", show);
    };
  }, []);

  const placement = useFloating(open, triggerRef, tooltipRef, side, align, tooltipTail);

  useEffect(() => {
    const tooltip = tooltipRef.current;
    if (!open || !tooltip) return;
    const hide = (): void => {
      setOpen(false);
    };
    // Esc를 취소해 툴팁이 Modal 안에 있어도 Modal(dialog)까지 닫히지 않게 한다.
    // 안쪽 요소(Select·SearchBar 목록 등)가 Esc를 먼저 처리해 취소했으면 그것만 닫히게 둔다.
    // 툴팁이 Popover 트리거에 붙어 함께 열려 있으면 Esc 한 번에 툴팁만 닫히고, 다음 Esc에 Popover가 닫힌다.
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      event.preventDefault();
      hide();
    };
    const onPointerDown = (event: PointerEvent): void => {
      const target = event.target as Node;
      if (!triggerRef.current?.contains(target) && !tooltip.contains(target)) hide();
    };
    // 툴팁 글자를 눌러도 요소의 포커스가 빠져(focusout) 닫히지 않게 한다.
    const keepFocus = (event: MouseEvent): void => {
      event.preventDefault();
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    tooltip.addEventListener("mousedown", keepFocus);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
      tooltip.removeEventListener("mousedown", keepFocus);
    };
  }, [open]);

  const describedBy = [children.props["aria-describedby"], open ? id : undefined].filter(Boolean).join(" ");
  const style = variants[variant];

  return (
    <span className={["inline-flex", className].filter(Boolean).join(" ")} ref={triggerRef}>
      {cloneElement(children, { "aria-describedby": describedBy || undefined })}
      {open ? (
        <span
          className={root}
          id={id}
          ref={tooltipRef}
          role="tooltip"
          style={{
            position: placement?.position,
            left: placement?.left ?? 0,
            top: placement?.top ?? 0,
            visibility: placement ? undefined : "hidden",
          }}
        >
          <span className={`${box} ${style.box}`}>
            {icon ? (
              <span className="flex h-[1lh] shrink-0 items-center">
                <Icon icon={icon} size={20} />
              </span>
            ) : null}
            <span>{content}</span>
          </span>
          {placement ? <Tail className={style.tail} placement={placement} /> : null}
        </span>
      ) : null}
    </span>
  );
}

// Figma arrow SVG(62x9)의 삼각형 path. 아래를 가리키며 x 25~37에 있다. 방향마다 돌리고 12x9(또는 9x12) 안으로 옮긴다.
const tailPath =
  "M25.2553 1.61394L30.2106 7.98512C30.611 8.49986 31.389 8.49987 31.7894 7.98512L36.7447 1.61394" +
  "C37.2556 0.957083 36.7875 0 35.9554 0L26.0446 2.33577e-06C25.2125 2.49835e-06 24.7444 0.957084 25.2553 1.61394Z";

// side는 툴팁이 요소의 어느 쪽에 있는지라, 꼬리는 반대쪽 모서리에 붙어 요소를 가리킨다.
const tails: Record<FloatingSide, { position: string; transform: string; vertical: boolean }> = {
  top: { position: "top-full -mt-0.75", transform: "translate(-25 0)", vertical: true },
  bottom: { position: "bottom-full -mb-0.75", transform: "translate(37 9) rotate(180)", vertical: true },
  left: { position: "left-full -ml-0.75", transform: "translate(0 37) rotate(-90)", vertical: false },
  right: { position: "right-full -mr-0.75", transform: "translate(9 -25) rotate(90)", vertical: false },
};

function Tail({ placement, className }: { placement: FloatingPlacement; className: string }): React.JSX.Element {
  const tail = tails[placement.side];
  const width = tail.vertical ? 12 : 9;
  const height = tail.vertical ? 9 : 12;
  return (
    <svg
      aria-hidden="true"
      className={`absolute ${tail.position} ${className}`}
      fill="none"
      height={height}
      style={tail.vertical ? { left: placement.tail - 6 } : { top: placement.tail - 6 }}
      viewBox={`0 0 ${width} ${height}`}
      width={width}
    >
      <path d={tailPath} fill="currentColor" transform={tail.transform} />
    </svg>
  );
}
