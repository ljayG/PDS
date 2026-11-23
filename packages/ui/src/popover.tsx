"use client";

import { cloneElement, useEffect, useId, useRef, useState } from "react";
import { close as closeIcon } from "@acme/icons";
import { ButtonIcon } from "./button-icon";
import { ButtonText } from "./button-text";
import { floatingRoot, useFloating } from "./floating";
import type { FloatingAlign, FloatingPlacement, FloatingTail } from "./floating";
import { Icon } from "./icon";

export type PopoverSide = "top" | "bottom";
export type PopoverAlign = FloatingAlign;

export interface PopoverAction {
  /** 버튼 글자(예: "바로가기"). */
  label: string;
  /** 누르면 실행하고 Popover를 닫는다. */
  onClick?: () => void;
}

export interface PopoverProps {
  /** 제목. dialog의 이름이 된다. */
  title: string;
  /** 본문. 글자나 작은 메뉴, 폼을 넣는다. 글(p) 안에 둔 Popover에는 글자만 넣는다(블록 요소는 HTML 중첩 규칙에 어긋난다). */
  content: React.ReactNode;
  /** 본문 아래 텍스트 버튼. 없으면 버튼을 그리지 않는다. */
  action?: PopoverAction;
  /** 여는 요소 하나(버튼). 누를 때마다 열고 닫으며 aria-haspopup, aria-expanded가 붙는다. */
  children: React.ReactElement<{
    "aria-haspopup"?: "dialog";
    "aria-expanded"?: boolean;
    "aria-controls"?: string;
  }>;
  /** 요소의 위, 아래 중 어디에 띄울지. 기본 top. 그쪽 공간이 모자라면 반대쪽으로 뒤집는다. */
  side?: PopoverSide;
  /** 꼬리 위치. start/end는 꼬리가 Popover 왼쪽/오른쪽 끝에서 24px 들어간 곳에 붙는다. 기본 center. */
  align?: PopoverAlign;
  /** 열림 상태(제어). 생략하면 내부에서 관리한다. */
  open?: boolean;
  /** 열리거나 닫힐 때 부른다. */
  onOpenChange?: (open: boolean) => void;
  /** 닫기 버튼의 이름. 기본 "닫기". */
  closeLabel?: string;
  /** 여는 요소를 감싸는 span(inline-flex)의 여백 같은 레이아웃용이다. */
  className?: string;
}

// 값은 Figma PDS_v2_leejw popover(343:54748) 기준.
// 박스: 폭 360, padding 24, 안쪽 gap 16, radius max(16), 1px border-neutral 테두리, surface-elevated-03 배경. 그림자 없음.
// 제목: Figma heading/xsmall(16px, SemiBold)이라 크기가 같은 text-body-medium + font-semibold, text-bolder. 닫기 버튼 자리만큼 오른쪽을 비운다.
// 본문: body/small(15px), text-subtle. 제목과 본문 사이 8. 버튼: Button__text small(label/small, text-secondary).
// 닫기: Button__icon ghost small(32, 아이콘 20), 테두리 안쪽에서 오른쪽 위 11(바깥에서 12).
// 꼬리: Figma arrow SVG(22x12, 안쪽 1px 테두리)를 그대로 쓰고 색만 토큰으로 칠한다. 박스와 1px 겹쳐 박스 테두리를 가린다.
// 꼬리 가운데는 start/end일 때 박스 끝에서 35px(Figma 꼬리 틀의 좌우 24 + 꼬리 반폭 11).
// Figma 정의가 없어 정한 것(사용자 확인):
// - 비모달 dialog. 여는 요소를 누르면 열고 닫는다. 열리면 Popover 안 첫 포커스 요소로, 닫기·버튼·Esc로 닫으면 여는 요소로 포커스를 돌린다.
//   바깥을 누르거나 포커스가 Popover와 여는 요소 밖으로 나가면 닫는다. 포커스를 가두지 않는다.
// - 위치는 Tooltip과 같은 규칙(floating.ts): 공간이 모자라면 반대쪽으로 뒤집고 화면 가장자리 8px 안으로 밀며, 꼬리는 요소 가운데를 가리킨다.
//   꼬리 끝과 요소 사이 4px(Figma 샘플과 같다). 폭은 화면이 좁으면 화면 폭 - 16. 지연, 애니메이션은 없다.
// insetHorizontal은 왼쪽·오른쪽에 놓일 때만 쓰여 Popover(위·아래만)에서는 쓰이지 않는다.
const popoverTail: FloatingTail = { insetVertical: 35, insetHorizontal: 35, length: 11, min: 27 };

const root = `${floatingRoot} w-[min(22.5rem,calc(100vw-1rem))]`;
const box =
  "relative flex flex-col items-start gap-4 rounded-max border border-border-neutral bg-surface-elevated-03 p-6";

const focusable =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * 요소를 누르면 그 옆에 열리는 작은 창(Figma popover). Tooltip보다 많은 정보나 간단한 액션을 담는다.
 * 흐름을 막지 않는 보조 기능에 쓴다. 중요한 결정은 Modal을, 내용이 화면을 대부분 가리면 BottomSheet를 쓴다(Figma 가이드).
 */
export function Popover({
  title,
  content,
  action,
  children,
  side = "top",
  align = "center",
  open: openProp,
  onOpenChange,
  closeLabel = "닫기",
  className,
}: PopoverProps): React.JSX.Element {
  const id = useId();
  const titleId = `${id}-title`;
  const maskId = `${id.replace(/[^\w-]/g, "")}-tail`;
  const [openState, setOpenState] = useState(false);
  const open = openProp ?? openState;
  const triggerRef = useRef<HTMLSpanElement>(null);
  const popoverRef = useRef<HTMLSpanElement>(null);
  const placement = useFloating(open, triggerRef, popoverRef, side, align, popoverTail);
  const placed = placement !== null;

  // 이벤트 리스너에서 최신 값을 쓰도록 ref에 둔다.
  const changeRef = useRef<(next: boolean, returnFocus: boolean) => void>(() => undefined);
  changeRef.current = (next, returnFocus) => {
    if (openProp === undefined) setOpenState(next);
    onOpenChange?.(next);
    if (!next && returnFocus) (triggerRef.current?.firstElementChild as HTMLElement | null)?.focus();
  };
  const toggleRef = useRef<() => void>(() => undefined);
  toggleRef.current = () => {
    changeRef.current(!open, false);
  };

  // 여는 요소를 누르면 열고 닫는다. 감싸는 span에 직접 단다(Popover는 span 밖에 그린다).
  useEffect(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const onClick = (): void => {
      toggleRef.current();
    };
    trigger.addEventListener("click", onClick);
    return () => {
      trigger.removeEventListener("click", onClick);
    };
  }, []);

  // 자리를 잡아 보이게 된 뒤 안의 첫 포커스 요소로 옮긴다(visibility hidden인 동안은 포커스할 수 없다).
  useEffect(() => {
    if (placed) popoverRef.current?.querySelector<HTMLElement>(focusable)?.focus();
  }, [placed]);

  useEffect(() => {
    const popover = popoverRef.current;
    const trigger = triggerRef.current;
    if (!open || !popover || !trigger) return;
    const inside = (node: EventTarget | null): boolean =>
      node instanceof Node && (popover.contains(node) || trigger.contains(node));
    // Esc를 취소해 Popover가 Modal 안에 있어도 Modal(dialog)까지 닫히지 않게 한다.
    // 안쪽 요소(Popover 안 Select·SearchBar 목록 등)가 Esc를 먼저 처리해 취소했으면 그것만 닫히게 둔다.
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      event.preventDefault();
      changeRef.current(false, true);
    };
    const onPointerDown = (event: PointerEvent): void => {
      if (!inside(event.target)) changeRef.current(false, false);
    };
    const onFocusOut = (event: FocusEvent): void => {
      if (event.relatedTarget && !inside(event.relatedTarget)) changeRef.current(false, false);
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    popover.addEventListener("focusout", onFocusOut);
    trigger.addEventListener("focusout", onFocusOut);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
      popover.removeEventListener("focusout", onFocusOut);
      trigger.removeEventListener("focusout", onFocusOut);
    };
  }, [open]);

  return (
    <>
      <span className={["inline-flex", className].filter(Boolean).join(" ")} ref={triggerRef}>
        {cloneElement(children, {
          "aria-haspopup": "dialog",
          "aria-expanded": open,
          "aria-controls": open ? id : undefined,
        })}
      </span>
      {open ? (
        <span
          aria-labelledby={titleId}
          className={root}
          id={id}
          ref={popoverRef}
          role="dialog"
          style={{
            position: placement?.position,
            left: placement?.left ?? 0,
            top: placement?.top ?? 0,
            visibility: placed ? undefined : "hidden",
          }}
        >
          <span className={box}>
            <span className="flex flex-col gap-2 self-stretch">
              <span className="block pr-6 text-body-medium font-semibold text-text-bolder" id={titleId}>
                {title}
              </span>
              <span className="block text-body-small text-text-subtle">{content}</span>
            </span>
            {action ? (
              <ButtonText
                onClick={() => {
                  action.onClick?.();
                  changeRef.current(false, true);
                }}
                size="small"
              >
                {action.label}
              </ButtonText>
            ) : null}
            <ButtonIcon
              aria-label={closeLabel}
              className="absolute right-2.75 top-2.75"
              onClick={() => {
                changeRef.current(false, true);
              }}
              size="small"
            >
              <Icon className="text-icon-gray" icon={closeIcon} />
            </ButtonIcon>
          </span>
          {placement ? <Tail maskId={maskId} placement={placement} /> : null}
        </span>
      ) : null}
    </>
  );
}

// Figma arrow SVG(22x12). 아래를 가리키는 삼각형과 안쪽 1px 테두리(mask), 박스 테두리를 가리는 윗변 흰 띠, 양 끝 테두리 이음.
const triangle = "M0 3.64699e-06L11 12L22 0L0 3.64699e-06Z";
const outline =
  "M11 12L10.2628 12.6757C10.4523 12.8824 10.7197 13 11 13C11.2803 13 11.5477 12.8824 11.7372 12.6757L11 12Z" +
  "M0 3.64699e-06L-1.65772e-07 -0.999996L-2.27324 -0.999996L-0.737154 0.675728L0 3.64699e-06Z" +
  "M22 0L22.7372 0.675725L24.2732 -1L22 -1V0Z" +
  "M11 12L11.7372 11.3243L0.737154 -0.675721L0 3.64699e-06L-0.737154 0.675728L10.2628 12.6757L11 12Z" +
  "M22 0L21.2628 -0.675725L10.2628 11.3243L11 12L11.7372 12.6757L22.7372 0.675725L22 0Z" +
  "M0 3.64699e-06L1.65772e-07 1L22 1V0V-1L-1.65772e-07 -0.999996L0 3.64699e-06Z";
const cornerRight = "M21.7266 0H20.5625L19.7266 1H21.7266V0Z";
const cornerLeft = "M0.273438 0H1.4375L2.27344 1H0.273438V0Z";

/** side top이면 Popover가 요소 위에 있어 꼬리는 아래를 가리키고, bottom이면 돌려서 위를 가리킨다. */
function Tail({ placement, maskId }: { placement: FloatingPlacement; maskId: string }): React.JSX.Element {
  const position = placement.side === "top" ? "top-full -mt-px" : "bottom-full -mb-px rotate-180";
  return (
    <svg
      aria-hidden="true"
      className={`absolute ${position}`}
      fill="none"
      height={12}
      style={{ left: placement.tail - 11 }}
      viewBox="0 0 22 12"
      width={22}
    >
      <mask fill="white" id={maskId}>
        <path d={triangle} />
      </mask>
      <path className="fill-surface-elevated-03" d={triangle} />
      <path className="fill-border-neutral" d={outline} mask={`url(#${maskId})`} />
      <rect className="fill-surface-elevated-03" height={1} width={20} x={1} />
      <path className="fill-border-neutral" d={cornerRight} />
      <path className="fill-border-neutral" d={cornerLeft} />
    </svg>
  );
}
