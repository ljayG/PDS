// Tooltip, Popover가 함께 쓰는 꼬리 달린 말풍선 위치 계산. exports에 등록하지 않는 내부 모듈이다.

import { useId, useLayoutEffect, useState } from "react";

export type FloatingSide = "top" | "bottom" | "left" | "right";
export type FloatingAlign = "start" | "center" | "end";

export interface FloatingPlacement {
  /** 실제로 놓인 쪽(공간이 모자라면 요청한 쪽의 반대). */
  side: FloatingSide;
  /** 박스 루트의 style에 그대로 넣는다. */
  position: "absolute" | "fixed";
  left: number | string;
  top: number | string;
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

/**
 * popover(top layer)의 UA 기본값(inset 0, margin auto, 테두리, 배경, padding)을 덮는 클래스.
 * position은 useFloating이 style로 정한다. fixed는 재기 전과 Popover API가 없을 때의 기본값이다.
 */
export const floatingRoot = "fixed right-auto bottom-auto z-30 m-0 overflow-visible border-0 bg-transparent p-0";

const clamp = (value: number, min: number, max: number): number =>
  Math.min(Math.max(value, min), Math.max(min, max));

/**
 * 요소 옆에 박스를 놓을 화면 좌표를 정한다. 그쪽 공간이 모자라고 반대쪽이 더 넓으면 뒤집는다.
 * 화면 밖으로 넘치면 가장자리 8px 안으로 밀고, 꼬리는 계속 요소 가운데를 가리킨다.
 */
function place(
  trigger: DOMRect,
  width: number,
  height: number,
  side: FloatingSide,
  align: FloatingAlign,
  tail: FloatingTail,
): { side: FloatingSide; x: number; y: number; tail: number } {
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
 * 열린 박스를 top layer(`popover="manual"`)에 올리고 `anchorRef` 옆에 놓을 style 값을 돌려준다. 닫히면 null.
 * 기준은 `anchorRef`의 첫 자식 요소다(감싸는 span은 부모 grid, flex에 따라 늘어날 수 있다).
 * 스크롤, 창 크기, 박스 크기(내용)가 바뀌면 뒤집기와 가장자리 밀기를 위해 다시 잰다. 값이 그대로면 다시 렌더하지 않는다.
 * 포커스할 때 브라우저가 요소를 화면 안으로 스크롤해도 닫히지 않는다.
 * 스크롤할 때 JS로 좌표를 고치면 스크롤보다 한 프레임 늦어 흔들리므로 브라우저가 붙이게 한다(Select의 useTopLayerList와 같은 방식).
 * - 문서 좌표(absolute, top layer의 기준은 문서 처음)라 페이지 스크롤은 브라우저가 함께 옮긴다.
 *   요소가 fixed나 top layer 조상(Modal, BottomSheet 등) 안에 있으면 페이지 스크롤에 움직이지 않으므로 화면 좌표(fixed)로 둔다.
 * - CSS anchor positioning을 지원하면(Chrome·Edge 125+, Safari 26+) 요소 기준 거리(`calc(anchor() + px)`)로 두어
 *   스크롤 상자 안의 스크롤도 브라우저가 따라가게 한다. 아니면 JS로 다시 잰다(이때는 조금 흔들릴 수 있다).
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
  const id = useId();
  const [placement, setPlacement] = useState<FloatingPlacement | null>(null);
  useLayoutEffect(() => {
    const floating = floatingRef.current;
    const anchor = anchorRef.current;
    if (!open || !floating || !anchor) {
      setPlacement(null);
      return;
    }
    const topLayer = "showPopover" in floating;
    if (topLayer) {
      floating.setAttribute("popover", "manual");
      if (!floating.matches(":popover-open")) floating.showPopover();
    }
    const target = anchor.firstElementChild ?? anchor;

    // Popover API가 없거나 fixed·top layer 조상이 있으면 화면 좌표(fixed)로 둔다. 그런 조상 안의 요소는 페이지 스크롤에 움직이지 않는다.
    let fixedContext = !topLayer;
    for (let node = anchor.parentElement; node && node !== document.body && !fixedContext; node = node.parentElement) {
      fixedContext = getComputedStyle(node).position === "fixed" || node.matches(":modal, :popover-open");
    }
    const position = fixedContext ? "fixed" : "absolute";
    // anchor-name은 문서 안에서 겹치면 안 되므로 useId로 만든다. ident에 못 쓰는 글자(:)는 뺀다.
    const anchorTarget =
      topLayer && target instanceof HTMLElement && CSS.supports("anchor-name: --a") && CSS.supports("top: anchor(top)")
        ? target
        : null;
    const name = `--pds-floating-${id.replace(/[^\w-]/g, "")}`;
    if (anchorTarget) {
      anchorTarget.style.setProperty("anchor-name", name);
      floating.style.setProperty("position-anchor", name);
      // 요소가 스크롤 상자 밖으로 가려져도 숨기지 않는다(기본값 anchors-visible). 미지원 브라우저와 같게 둔다.
      floating.style.setProperty("position-visibility", "always");
    }
    // 스크롤로 생기는 소수 오차 때문에 값이 달라져 다시 렌더하지 않게 자른다.
    const round = (value: number): number => Math.round(value * 100) / 100;

    const measure = (): void => {
      const rect = target.getBoundingClientRect();
      const { side: actual, x, y, tail: tailAt } = place(
        rect,
        floating.offsetWidth,
        floating.offsetHeight,
        side,
        align,
        tail,
      );
      let left: number | string = x;
      let top: number | string = y;
      if (anchorTarget) {
        left = `calc(anchor(left) + ${round(x - rect.left)}px)`;
        top = `calc(anchor(top) + ${round(y - rect.top)}px)`;
      } else if (!fixedContext) {
        left = round(x + window.scrollX);
        top = round(y + window.scrollY);
      }
      const next: FloatingPlacement = { side: actual, position, left, top, tail: tailAt };
      // 값이 그대로면 이전 값을 돌려줘 다시 렌더하지 않는다(스크롤, ResizeObserver 첫 호출 등).
      setPlacement((prev) =>
        prev &&
        prev.side === next.side &&
        prev.left === next.left &&
        prev.top === next.top &&
        prev.tail === next.tail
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
      if (anchorTarget?.style.getPropertyValue("anchor-name") === name) anchorTarget.style.removeProperty("anchor-name");
    };
  }, [open, anchorRef, floatingRef, side, align, tail, id]);
  return placement;
}
