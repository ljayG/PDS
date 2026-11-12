"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";
import { ButtonIcon } from "./button-icon";

export interface TagListProps {
  /** 태그들(TagSorting large 기준). */
  children: React.ReactNode;
  /** 처음에 펼친 상태로 시작할지. */
  defaultExpanded?: boolean;
  /** 여백, 정렬 같은 레이아웃용이다. */
  className?: string;
}

// 값은 Figma PDS_v2 tag_list(11161:40653)와 샘플(11365:35896) 기준.
// 닫힘: 한 줄(gap 4px)로 두고 넘친 태그는 잘린다. 오른쪽 끝에 그라디언트(24px) + 원형 버튼(swiper)을 겹친다.
// 닫힌 목록은 가로 스크롤 영역이다(스크롤바는 숨김). 터치, 트랙패드는 기본 스크롤로, 마우스는 끌어서 넘긴다.
// 펼침: 줄바꿈(가로, 세로 gap 4px)하고, 버튼은 첫 줄 오른쪽에 자리를 차지한다.
// Figma 정의가 없어 정한 것:
// - 버튼은 닫힘 상태에서 한 줄을 넘칠 때만 보인다(크기를 재서 판단). 펼치면 접을 때까지 보인다.
// - 펼치면 화살표를 위로 돌리고, 다시 누르면 접는다.
// - 원형 버튼은 ButtonIcon outlined small을 쓴다(Figma swiper는 테두리 0.8px, 아이콘 19.2px로 조금 다르다).
// - 그라디언트는 흰 배경 기준이다(Figma color/alpha/base0 -> base100).
// - 버튼이 보이면 끝 여백(64px)과 scroll-padding을 둬서, 끝까지 넘기거나 Tab으로 이동했을 때 태그가 버튼에 가리지 않게 한다.
// - 포커스가 있던 태그가 지워지면(x로 삭제) 같은 자리의 태그(마지막이면 앞 태그)의 같은 버튼으로 포커스를 옮긴다.
//   포커스가 페이지 처음으로 돌아가 키보드 사용자가 위치를 잃지 않게 하려는 것이다.
// - 마우스로 4px 넘게 끌었으면 손을 뗄 때의 클릭(다시 검색, 삭제)은 무시한다.
const dragThreshold = 4;

// 태그 안에서 포커스를 받는 요소는 버튼(글자, x)뿐이다.
const focusableSelector = "button";

interface FocusSpot {
  /** 포커스가 있던 태그의 순서. */
  tag: number;
  /** 그 태그 안에서 몇 번째 포커스 요소였는지(글자 버튼 0, x 1 등). */
  slot: number;
}

// 마우스 포인터는 하나라 pointerId는 따로 구분하지 않는다.
interface DragState {
  startX: number;
  startScroll: number;
  moved: boolean;
}

export function TagList({
  children,
  defaultExpanded = false,
  className,
}: TagListProps): React.JSX.Element {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [overflowing, setOverflowing] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const listId = useId();
  const drag = useRef<DragState | null>(null);
  const suppressClick = useRef(false);
  const [dragging, setDragging] = useState(false);
  const focusSpot = useRef<FocusSpot | null>(null);

  // 태그가 바뀐 뒤, 포커스가 있던 요소가 지워져 포커스가 사라졌으면 같은 자리로 옮긴다.
  useLayoutEffect(() => {
    const list = listRef.current;
    const spot = focusSpot.current;
    if (!list || !spot) return;
    focusSpot.current = null;
    const active = document.activeElement;
    if (active && active !== document.body) return;
    const tag = list.children.item(Math.min(spot.tag, list.children.length - 1));
    if (!tag) return;
    const targets = tag.querySelectorAll<HTMLElement>(focusableSelector);
    if (targets.length > 0) targets[Math.min(spot.slot, targets.length - 1)].focus();
  }, [children]);

  // 닫힌 목록이 넘치는지 잰다. 끝 여백은 빼고 마지막 태그의 오른쪽 끝으로 잰다(여백 때문에 계속 넘치는 것으로 보이지 않게).
  const measure = (): void => {
    const list = listRef.current;
    if (!list || expanded) return;
    const last = list.lastElementChild;
    const contentRight = last
      ? last.getBoundingClientRect().right - list.getBoundingClientRect().left + list.scrollLeft
      : 0;
    setOverflowing(contentRight > list.clientWidth);
  };
  const measureRef = useRef(measure);
  measureRef.current = measure;

  // 태그가 바뀌면(children) 다시 잰다.
  useLayoutEffect(() => {
    measureRef.current();
  }, [expanded, children]);

  // 목록 폭이 바뀌면 다시 잰다. observer는 펼침 상태가 바뀔 때만 새로 만든다.
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list || expanded) return;
    const observer = new ResizeObserver(() => {
      measureRef.current();
    });
    observer.observe(list);
    return () => {
      observer.disconnect();
    };
  }, [expanded]);

  const showToggle = expanded || overflowing;

  // 마우스 끌기. 터치와 펜은 브라우저 기본 스크롤에 맡긴다.
  const pointerDown = (event: React.PointerEvent<HTMLDivElement>): void => {
    if (expanded || event.pointerType !== "mouse" || event.button !== 0) return;
    suppressClick.current = false;
    drag.current = {
      startX: event.clientX,
      startScroll: event.currentTarget.scrollLeft,
      moved: false,
    };
  };
  const pointerMove = (event: React.PointerEvent<HTMLDivElement>): void => {
    const state = drag.current;
    if (!state) return;
    const distance = event.clientX - state.startX;
    if (!state.moved) {
      if (Math.abs(distance) < dragThreshold) return;
      state.moved = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      setDragging(true);
    }
    event.currentTarget.scrollLeft = state.startScroll - distance;
  };
  const pointerEnd = (): void => {
    const state = drag.current;
    if (!state) return;
    suppressClick.current = state.moved;
    drag.current = null;
    setDragging(false);
  };

  return (
    <div
      className={["relative flex items-start gap-1", className].filter(Boolean).join(" ")}
    >
      <div
        className={[
          "flex min-w-0 flex-1 items-center gap-1",
          expanded
            ? "flex-wrap"
            : "overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
          !expanded && showToggle ? "scroll-pr-16 pr-16" : "",
          dragging ? "cursor-grabbing select-none" : "",
        ]
          .filter(Boolean)
          .join(" ")}
        id={listId}
        onBlur={(event) => {
          // 진짜로 포커스가 떠난 경우(요소가 아직 문서에 있음)는 기억을 지운다. 지워져서 사라진 경우만 남긴다.
          // 목록 안에서 다른 태그로 옮긴 경우(그새 새 자리가 기록됨)는 그대로 둔다.
          const target = event.target;
          const spot = focusSpot.current;
          queueMicrotask(() => {
            if (target.isConnected && focusSpot.current === spot) focusSpot.current = null;
          });
        }}
        onClickCapture={(event) => {
          if (!suppressClick.current) return;
          suppressClick.current = false;
          event.preventDefault();
          event.stopPropagation();
        }}
        onFocus={(event) => {
          const list = event.currentTarget;
          const tags = Array.from(list.children);
          const tag = tags.findIndex((child) => child.contains(event.target));
          if (tag < 0) return;
          const slot = Array.from(tags[tag].querySelectorAll(focusableSelector)).findIndex(
            (element) => element === (event.target as EventTarget),
          );
          focusSpot.current = { tag, slot };
        }}
        onPointerCancel={pointerEnd}
        onPointerDown={pointerDown}
        onPointerMove={pointerMove}
        onPointerUp={pointerEnd}
        ref={listRef}
      >
        {children}
      </div>
      {showToggle ? (
        <div
          className={[
            "flex h-10 shrink-0 items-center",
            expanded ? "" : "absolute top-0 right-0",
          ]
            .filter(Boolean)
            .join(" ")}
        >
          <span
            aria-hidden="true"
            className="h-full w-6 bg-linear-to-r from-alpha-base0 from-27% to-alpha-base100"
          />
          <span className="flex h-full items-center bg-surface-elevated-01 pr-2">
            <ButtonIcon
              aria-controls={listId}
              aria-expanded={expanded}
              aria-label={expanded ? "태그 접기" : "태그 펼치기"}
              onClick={() => {
                setExpanded((value) => !value);
              }}
              size="small"
              variant="outlined"
            >
              {/* 경로는 select-popup의 chevron(large)과 같다. */}
              <svg
                className={`text-icon-gray transition-transform duration-200 ${expanded ? "rotate-180" : ""}`}
                fill="none"
                viewBox="0 0 20 20"
              >
                <path
                  d="M14.7021 7.02067C14.9666 6.76481 15.3885 6.77189 15.6445 7.03613C15.9006 7.30068 15.8944 7.72326 15.6299 7.97933L10.4639 12.9793C10.2054 13.2295 9.79462 13.2294 9.53613 12.9793L4.3693 7.97933L4.32292 7.92887C4.10527 7.67056 4.11386 7.28411 4.35384 7.03613C4.59394 6.78803 4.98045 6.76651 5.24577 6.97591L5.29704 7.02067L9.99919 11.5715L14.7021 7.02067Z"
                  fill="currentColor"
                />
              </svg>
            </ButtonIcon>
          </span>
        </div>
      ) : null}
    </div>
  );
}
