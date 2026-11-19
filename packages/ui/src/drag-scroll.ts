import { useRef, useState } from "react";

// 가로 스크롤 줄을 마우스로 끌어 넘기는 내부 훅. Tabs(TabRow)와 TagList가 쓴다.
// 터치와 펜은 브라우저 기본 스크롤에 맡긴다.
// - 마우스 왼쪽 버튼이고 줄이 넘칠 때만 끌기를 시작한다. 클릭하다 조금 움직였을 때 클릭이 무시되지 않게 한다.
// - 4px 넘게 움직이면 끌기로 보고, 손을 뗄 때의 마우스 클릭 하나를 막는다.
//   키보드, 스크린리더, 코드 클릭(detail 0)은 끌기와 무관해 막지 않는다. 클릭 없이 끝났으면 다음 누름에서 지운다.
// - 끌기를 시작하는 순간 기준점을 다시 잡는다. 누를 때 포커스가 가며 스크롤이 움직였을 수 있어서다.
const dragThreshold = 4;

// 마우스 포인터는 하나라 pointerId는 따로 구분하지 않는다.
interface DragState {
  startX: number;
  startScroll: number;
  moved: boolean;
}

interface DragScrollHandlers {
  onClickCapture: (event: React.MouseEvent<HTMLElement>) => void;
  onPointerCancel: () => void;
  onPointerDown: (event: React.PointerEvent<HTMLElement>) => void;
  onPointerMove: (event: React.PointerEvent<HTMLElement>) => void;
  onPointerUp: () => void;
}

/**
 * enabled가 false면(스크롤하지 않는 줄) 끌기를 시작하지 않는다.
 * handlers는 스크롤 요소에 펼치고, className(끌기 중 커서, 글자 선택 막기)은 그 요소의 클래스에 더한다.
 */
export function useDragScroll(enabled: boolean): {
  className: string;
  handlers: DragScrollHandlers;
} {
  const drag = useRef<DragState | null>(null);
  const suppressClick = useRef(false);
  const [dragging, setDragging] = useState(false);

  const end = (): void => {
    const state = drag.current;
    if (!state) return;
    suppressClick.current = state.moved;
    drag.current = null;
    setDragging(false);
  };

  return {
    className: dragging ? "cursor-grabbing select-none" : "",
    handlers: {
      onClickCapture: (event) => {
        if (!suppressClick.current || event.detail === 0) return;
        suppressClick.current = false;
        event.preventDefault();
        event.stopPropagation();
      },
      onPointerCancel: end,
      onPointerDown: (event) => {
        suppressClick.current = false;
        if (!enabled || event.pointerType !== "mouse" || event.button !== 0) return;
        const element = event.currentTarget;
        if (element.scrollWidth <= element.clientWidth) return;
        drag.current = { startX: event.clientX, startScroll: element.scrollLeft, moved: false };
      },
      onPointerMove: (event) => {
        const state = drag.current;
        if (!state) return;
        const element = event.currentTarget;
        if (!state.moved) {
          if (Math.abs(event.clientX - state.startX) < dragThreshold) return;
          state.moved = true;
          state.startX = event.clientX;
          state.startScroll = element.scrollLeft;
          element.setPointerCapture(event.pointerId);
          setDragging(true);
        }
        element.scrollLeft = state.startScroll - (event.clientX - state.startX);
      },
      onPointerUp: end,
    },
  };
}
