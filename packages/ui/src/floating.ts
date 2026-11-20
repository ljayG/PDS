// Tooltip, Popover가 함께 쓰는 꼬리 달린 말풍선 위치 계산. exports에 등록하지 않는 내부 모듈이다.

import { useLayoutEffect, useState } from "react";

export type FloatingSide = "top" | "bottom" | "left" | "right";
export type FloatingAlign = "start" | "center" | "end";

export interface FloatingPlacement {
  /** 실제로 놓인 쪽(공간이 모자라면 요청한 쪽의 반대). */
  side: FloatingSide;
  x: number;
  y: number;
  /** 꼬리 가운데의 박스 기준 위치(위·아래면 왼쪽에서, 왼쪽·오른쪽이면 위에서). */
  tail: number;
}

/** 꼬리 치수. 컴포넌트마다 모듈 상수로 둔다(매 렌더 새로 만들지 않는다). */
export interface FloatingTail {
  /** start/end일 때 꼬리 가운데와 박스 끝 사이(위·아래 놓일 때). */
  insetVertical: number;
  /** start/end일 때 꼬리 가운데와 박스 끝 사이(왼쪽·오른쪽 놓일 때). */
  insetHorizontal: number;
  /** 박스 밖으로 보이는 꼬리 길이. */
  length: number;
  /** 꼬리 가운데가 박스 끝에서 떨어져야 하는 최소 거리(모서리 radius 밖으로 나가지 않게). */
  min: number;
}

/** 꼬리 끝과 요소 사이. */
const GAP = 4;
/** 화면 가장자리 여백. */
const EDGE = 8;

const opposite: Record<FloatingSide, FloatingSide> = {
  top: "bottom",
  bottom: "top",
  left: "right",
  right: "left",
};

/** popover(top layer)의 UA 기본값(inset 0, margin auto, 테두리, 배경, padding)을 덮는 클래스. */
export const floatingRoot = "fixed right-auto bottom-auto z-30 m-0 overflow-visible border-0 bg-transparent p-0";

const clamp = (value: number, min: number, max: number): number =>
  Math.min(Math.max(value, min), Math.max(min, max));

/**
 * 요소 옆에 박스를 놓을 좌표를 정한다. 그쪽 공간이 모자라고 반대쪽이 더 넓으면 뒤집는다.
 * 화면 밖으로 넘치면 가장자리 8px 안으로 밀고, 꼬리는 계속 요소 가운데를 가리킨다.
 */
function place(
  trigger: DOMRect,
  width: number,
  height: number,
  side: FloatingSide,
  align: FloatingAlign,
  tail: FloatingTail,
): FloatingPlacement {
  const view = { width: document.documentElement.clientWidth, height: document.documentElement.clientHeight };
  const room: Record<FloatingSide, number> = {
    top: trigger.top,
    bottom: view.height - trigger.bottom,
    left: trigger.left,
    right: view.width - trigger.right,
  };
  const vertical = side === "top" || side === "bottom";
  const offset = GAP + tail.length;
  const need = (vertical ? height : width) + offset + EDGE;
  const actual = room[side] < need && room[opposite[side]] > room[side] ? opposite[side] : side;

  const size = vertical ? width : height;
  const center = vertical ? trigger.left + trigger.width / 2 : trigger.top + trigger.height / 2;
  const inset = vertical ? tail.insetVertical : tail.insetHorizontal;
  const starts: Record<FloatingAlign, number> = {
    start: center - inset,
    center: center - size / 2,
    end: center + inset - size,
  };
  const start = clamp(starts[align], EDGE, (vertical ? view.width : view.height) - EDGE - size);
  const tailAt = clamp(center - start, tail.min, size - tail.min);

  const main: Record<FloatingSide, number> = {
    top: trigger.top - offset - height,
    bottom: trigger.bottom + offset,
    left: trigger.left - offset - width,
    right: trigger.right + offset,
  };
  return vertical
    ? { side: actual, x: start, y: main[actual], tail: tailAt }
    : { side: actual, x: main[actual], y: start, tail: tailAt };
}

/**
 * 열린 박스를 top layer(`popover="manual"`)에 올리고 `anchorRef` 옆 좌표를 돌려준다. 닫히면 null.
 * 기준은 `anchorRef`의 첫 자식 요소다(감싸는 span은 부모 grid, flex에 따라 늘어날 수 있다).
 * 스크롤, 창 크기, 박스 크기(내용)가 바뀌면 다시 잰다. 포커스할 때 브라우저가 요소를 화면 안으로 스크롤해도 닫히지 않는다.
 * popover는 React 18 타입에 없어 직접 단다. Popover API가 없으면 fixed + z-30으로 그린다.
 * 박스의 폭은 놓인 위치와 관계없어야 한다(w-max + max-w, 또는 고정 폭). 그래야 왼쪽 0에서 잰 폭과 같다.
 */
export function useFloating(
  open: boolean,
  anchorRef: React.RefObject<HTMLElement>,
  floatingRef: React.RefObject<HTMLElement>,
  side: FloatingSide,
  align: FloatingAlign,
  tail: FloatingTail,
): FloatingPlacement | null {
  const [placement, setPlacement] = useState<FloatingPlacement | null>(null);
  useLayoutEffect(() => {
    const floating = floatingRef.current;
    const anchor = anchorRef.current;
    if (!open || !floating || !anchor) {
      setPlacement(null);
      return;
    }
    if ("showPopover" in floating) {
      floating.setAttribute("popover", "manual");
      if (!floating.matches(":popover-open")) floating.showPopover();
    }
    const target = anchor.firstElementChild ?? anchor;
    const measure = (): void => {
      const next = place(target.getBoundingClientRect(), floating.offsetWidth, floating.offsetHeight, side, align, tail);
      // 좌표가 그대로면 이전 값을 돌려줘 다시 렌더하지 않는다(스크롤, ResizeObserver 첫 호출 등).
      setPlacement((prev) =>
        prev && prev.side === next.side && prev.x === next.x && prev.y === next.y && prev.tail === next.tail
          ? prev
          : next,
      );
    };
    measure();
    const resize = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    resize?.observe(floating);
    document.addEventListener("scroll", measure, { capture: true, passive: true });
    window.addEventListener("resize", measure);
    return () => {
      resize?.disconnect();
      document.removeEventListener("scroll", measure, { capture: true });
      window.removeEventListener("resize", measure);
    };
  }, [open, anchorRef, floatingRef, side, align, tail]);
  return placement;
}
