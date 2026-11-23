"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { chevronDown } from "@acme/icons";
import { ButtonIcon } from "./button-icon";
import { useDragScroll } from "./drag-scroll";
import { Icon } from "./icon";
import { stickyClass } from "./sticky";
import type { StickyProps } from "./sticky";

// sticky면 고정된 채로 세로 스크롤할 때 펼친 목록을 닫는다.
export interface TagListProps extends StickyProps {
  /** 태그들(TagSorting large 기준). */
  children: React.ReactNode;
  /** 처음에 펼친 상태로 시작할지. */
  defaultExpanded?: boolean;
  /** 여백, 정렬 같은 레이아웃용이다. */
  className?: string;
}

// 세로로 스크롤되는 가장 가까운 조상. 없으면 null(페이지 스크롤).
function scrollParent(element: HTMLElement): HTMLElement | null {
  for (let node = element.parentElement; node && node !== document.body; node = node.parentElement) {
    if (/auto|scroll|overlay/.test(getComputedStyle(node).overflowY)) return node;
  }
  return null;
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
// - sticky: 스크롤로 위에 닿으면 stickyTop(px)에 고정하고 배경(surface-elevated-01)만 깐다(그림자, 구분선 없음).
//   펼친 목록이 화면을 가리지 않게, 고정된 채로 세로 스크롤하면 닫는다. 고정 전(페이지 중간)에는 스크롤해도 그대로 둔다.
//   고정 여부는 스크롤할 때 목록 위 끝이 고정 위치(스크롤 영역 위 끝 + stickyTop)와 같은지로 잰다.
//   닫혀도 상단에 고정된 채로 둔다(아래 본문이 줄어든 높이만큼 위로 당겨진다).
//   className의 여백(예: py-4)도 배경 안에 들어가 고정된 채 유지된다. 펼침 버튼은 여백과 관계없이 첫 줄에 맞는다.

// 태그 안에서 포커스를 받는 요소는 버튼(글자, x)뿐이다.
const focusableSelector = "button";

interface FocusSpot {
  /** 포커스가 있던 태그의 순서. */
  tag: number;
  /** 그 태그 안에서 몇 번째 포커스 요소였는지(글자 버튼 0, x 1 등). */
  slot: number;
}

export function TagList({
  children,
  defaultExpanded = false,
  sticky = false,
  stickyTop = 0,
  className,
}: TagListProps): React.JSX.Element {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [overflowing, setOverflowing] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const listId = useId();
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

  // 고정된 채로 세로 스크롤하면 펼친 목록을 닫는다.
  // 닫히며 높이가 줄면 브라우저 scroll anchoring이 그만큼 스크롤을 되돌려 목록이 상단에서 내려온다.
  // 상단에 고정된 채 닫히도록, 닫힘이 그려질 때까지 스크롤 영역의 anchoring을 끈다(아래 본문이 위로 당겨진다).
  // 닫힘이 언제 반영될지 모르므로 되돌리기는 반영 뒤(layout effect)에 한다. flushSync는 react-dom 의존이 생겨 쓰지 않는다.
  const anchorOff = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const box = boxRef.current;
    if (!sticky || !expanded || !box) return;
    const scroller = scrollParent(box);
    const target = scroller ?? window;
    const root = scroller ?? document.documentElement;
    const onScroll = (): void => {
      const top = scroller ? scroller.getBoundingClientRect().top + scroller.clientTop : 0;
      if (Math.abs(box.getBoundingClientRect().top - (top + stickyTop)) >= 1) return;
      root.style.overflowAnchor = "none";
      anchorOff.current = root;
      setExpanded(false);
    };
    target.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      target.removeEventListener("scroll", onScroll);
    };
  }, [sticky, stickyTop, expanded]);

  // 닫힘이 반영된 다음 프레임의 레이아웃이 끝난 뒤(두 번째 프레임) anchoring을 되돌린다.
  // 되돌리기 전에 사라지면 프레임을 취소하고 바로 되돌린다.
  const anchorFrame = useRef(0);
  useLayoutEffect(() => {
    const root = anchorOff.current;
    if (!root) return;
    cancelAnimationFrame(anchorFrame.current);
    anchorFrame.current = requestAnimationFrame(() => {
      anchorFrame.current = requestAnimationFrame(() => {
        anchorFrame.current = 0;
        anchorOff.current = null;
        root.style.overflowAnchor = "";
      });
    });
  }, [expanded]);
  useEffect(
    () => () => {
      cancelAnimationFrame(anchorFrame.current);
      if (anchorOff.current) anchorOff.current.style.overflowAnchor = "";
    },
    [],
  );

  const showToggle = expanded || overflowing;

  // 마우스 끌기(drag-scroll.ts). 펼치면 줄바꿈이라 끌 것이 없다.
  const { className: dragClass, handlers: dragHandlers } = useDragScroll(!expanded);

  return (
    <div
      className={[sticky ? stickyClass : "", className].filter(Boolean).join(" ")}
      ref={boxRef}
      style={sticky ? { top: stickyTop } : undefined}
    >
      {/* 펼침 버튼의 기준. className으로 바깥에 여백을 줘도 버튼은 첫 줄에 맞는다. */}
      <div className="relative flex items-start gap-1">
        <div
          className={[
            "flex min-w-0 flex-1 items-center gap-1",
            expanded
              ? "flex-wrap"
              : "overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
            !expanded && showToggle ? "scroll-pr-16 pr-16" : "",
            dragClass,
          ]
            .filter(Boolean)
            .join(" ")}
          {...dragHandlers}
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
              // 끝 색은 옆 버튼 영역 배경과 같아야 이어진다(alpha-base100은 다크모드에서 검정).
              className="h-full w-6 bg-linear-to-r from-alpha-base0 from-27% to-surface-elevated-01"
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
                <Icon
                  className={`text-icon-gray transition-transform duration-200 ${expanded ? "rotate-180" : ""}`}
                  icon={chevronDown}
                />
              </ButtonIcon>
            </span>
          </div>
        ) : null}
      </div>
    </div>
  );
}
