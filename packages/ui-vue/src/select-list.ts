import { ref, watch } from "vue";
import type { Ref } from "vue";
import type { FieldSize } from "./field";

// 목록 모양과 위치 계산. 내부 조각이다(exports에 넣지 않는다). @acme/ui select-popup.tsx에서
// 이메일 자동완성과 SearchBar 제안이 쓰는 부분(목록 클래스, useListPlacement)만 옮겼다.
// 팝업 본체(top layer, 모바일 BottomSheet)는 Select와 함께 4단계에서 옮긴다.

// 값은 Figma PDS_v2 Select_box 기준. 목록은 그림자 shadow2(= shadow-floating)이고 Figma에서는 트리거와 2px 겹친다.
// 목록은 항목 5개 높이까지 보이고 넘치면 스크롤된다(max-h = 항목 x 5 + padding 16 + 테두리 2).
export const listSizes: Record<FieldSize, { list: string; option: string; check: string }> = {
  large: { list: "max-h-74.5", option: "h-14 p-3 rounded-large text-label-large", check: "size-6" },
  medium: {
    list: "max-h-64.5",
    option: "h-12 px-3 py-2.5 rounded-medium text-label-medium",
    check: "size-5",
  },
  small: { list: "max-h-54.5", option: "h-10 px-3 py-2 rounded-medium text-label-small", check: "size-4" },
};

// 목록 위치는 listPlacement로 따로 붙인다(트리거 아래 또는 위, 트리거와 2px 겹침).
export const listBase =
  "absolute inset-x-0 z-10 flex flex-col overflow-y-auto rounded-xlarge border " +
  "border-border-neutral-light bg-surface-elevated-03 p-2 shadow-floating";

export const listPlacement = { below: "top-full -mt-0.5", above: "bottom-full -mb-0.5" } as const;

export const optionBase = "flex shrink-0 cursor-pointer items-center gap-2 active:bg-action-neutral-pressed";

/**
 * 목록을 트리거 아래와 위 중 어디에 열지 정한다. 아래 공간이 모자라고 위가 더 넓으면 위.
 * 아래로 그린 목록을 칠하기 전에 잰다(flush: "post", 화면에 그리기 전). 기준은 목록이 붙은 relative 부모(offsetParent)다.
 * 목록 높이는 항목 수에 따라 달라서 항목 수가 바뀌면 다시 잰다. 닫히면 아래로 돌아간다.
 */
export function useListPlacement(
  open: Ref<boolean>,
  listRef: Ref<HTMLElement | undefined>,
  itemCount: Ref<number>,
): Ref<keyof typeof listPlacement> {
  const placement = ref<keyof typeof listPlacement>("below");
  watch(
    [open, itemCount, listRef],
    () => {
      const list = listRef.value;
      if (!open.value || !list?.offsetParent) {
        placement.value = "below";
        return;
      }
      const anchor = list.offsetParent.getBoundingClientRect();
      const below = window.innerHeight - anchor.bottom;
      placement.value = list.offsetHeight > below && anchor.top > below ? "above" : "below";
    },
    { flush: "post" },
  );
  return placement;
}
