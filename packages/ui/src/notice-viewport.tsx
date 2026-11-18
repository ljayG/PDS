import { useCallback, useLayoutEffect, useRef } from "react";

// Toast, Snackbar가 같이 쓰는 화면 위·아래 알림 자리. 내부 조각이라 exports에 등록하지 않는다.

export type NoticePosition = "top" | "bottom";

// 값은 Figma PDS_v2 Toast(11389:81764)·Snackbar(11389:82415) 샘플 기준: 화면 끝에서 40, 가로 가운데.
// Figma 정의가 없어 정한 것: 좌우 여백 20.
// top layer(Popover API)에 올려 열린 Modal, BottomSheet 위에도 보인다. 미지원 브라우저는 fixed로만 뜬다.
// UA의 popover 기본값(inset 0, margin auto, 테두리, 배경, padding, 너비)은 클래스로 덮는다.
export const noticeViewportBase =
  "pointer-events-none fixed inset-x-0 z-50 m-0 flex w-auto flex-col items-center " +
  "overflow-visible border-0 bg-transparent px-5 py-0";

export const noticeViewportPositions: Record<NoticePosition, string> = {
  top: "top-10 bottom-auto",
  bottom: "top-auto bottom-10",
};

// Figma 정의가 없어 정한 것: 0.2초 동안 투명도와 위치(8px)가 바뀌며 나타나고 사라진다.
// 나타날 때 화면 끝 쪽에서 들어오고 사라질 때 그쪽으로 나간다. 알림 자체의 클래스와 함께 쓴다.
export const noticeTransition =
  "transition-[opacity,translate,display] transition-discrete duration-200 motion-reduce:transition-none";

export const noticeMotions: Record<
  NoticePosition,
  { shown: string; hidden: string }
> = {
  top: {
    shown:
      "flex translate-y-0 opacity-100 starting:-translate-y-2 starting:opacity-0",
    hidden: "hidden -translate-y-2 opacity-0",
  },
  bottom: {
    shown:
      "flex translate-y-0 opacity-100 starting:translate-y-2 starting:opacity-0",
    hidden: "hidden translate-y-2 opacity-0",
  },
};

/**
 * 알림 자리를 top layer에 올린다. 반환한 ref를 자리 요소에 달고,
 * 알림이 열릴 때 `raise`를 불러 나중에 열린 모달보다 위로 다시 올린다.
 */
export function useTopLayer(): {
  // RefObject는 React 18과 19의 타입이 달라 둘 다 받는 Ref로 둔다.
  ref: React.Ref<HTMLDivElement>;
  raise: () => void;
} {
  const ref = useRef<HTMLDivElement>(null);

  // popover는 React 18 타입에 없어 직접 단다.
  useLayoutEffect(() => {
    const viewport = ref.current;
    if (!viewport || !("showPopover" in viewport)) return;
    viewport.setAttribute("popover", "manual");
    viewport.showPopover();
    return () => {
      if (viewport.matches(":popover-open")) viewport.hidePopover();
    };
  }, []);

  // ref만 쓰므로 한 번 만들어 둔다. 알림의 effect가 이 함수 때문에 다시 돌지 않는다.
  const raise = useCallback((): void => {
    const viewport = ref.current;
    if (!viewport?.matches(":popover-open")) return;
    viewport.hidePopover();
    viewport.showPopover();
  }, []);

  return { ref, raise };
}
