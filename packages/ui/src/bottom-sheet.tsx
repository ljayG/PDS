"use client";

import { useId } from "react";
import { Overlay } from "./overlay";
import { SheetLayout } from "./sheet-layout";

/** floating: 하단에서 24px 떠 있고 네 모서리가 둥글다. filled: 하단에 붙고 위쪽 모서리만 둥글다. */
export type BottomSheetType = "floating" | "filled";
/** flexible: 내용만큼의 높이. fixed: 화면 위 80px만 남기고 채운다. */
export type BottomSheetHeight = "flexible" | "fixed";

export interface BottomSheetProps {
  open: boolean;
  /** 딤 클릭, Esc, 닫기 버튼에서 호출된다. `open`을 false로 바꿔 닫는다. */
  onClose: () => void;
  title: React.ReactNode;
  /** 본문. 목록, 달력 등 임의 내용을 넣는다. 넘치면 본문만 스크롤된다. */
  children?: React.ReactNode;
  /**
   * 하단 버튼(`Button`들). 첫 버튼은 내용 폭, 나머지는 남은 폭을 채운다(버튼이 하나면 전체 폭).
   * 하단에 고정되며, 생략하면 하단 영역을 그리지 않는다.
   */
  footer?: React.ReactNode;
  type?: BottomSheetType;
  height?: BottomSheetHeight;
}

// 값은 Figma PDS_v2 Bottom sheet 기준(모바일 390). 위 여백 80, radius 16, 그림자 없음.
// 제목은 Figma heading/medium(20px)이라 크기가 같은 text-heading-small을 쓴다.
// Figma 정의가 없어 추가한 것:
// - md 이상에서는 가운데 카드(Modal처럼)로 바뀐다. 최대 너비 512px, 위아래 여백 80, Modal 그림자.
//   이때 height="fixed"도 내용만큼의 높이가 된다.
// - 전환: 모바일은 아래에서 올라오고, md 이상은 페이드. 0.2s.
// - iOS 홈 인디케이터는 그리지 않는다.
const overlayBase =
  "flex-col justify-end pt-20 " +
  "max-md:translate-y-full max-md:open:translate-y-0 max-md:starting:open:translate-y-full " +
  "md:items-center md:justify-center md:px-6 md:py-20 " +
  "md:opacity-0 md:open:opacity-100 md:starting:open:opacity-0";

const overlayTypes: Record<BottomSheetType, string> = {
  floating: "pb-6",
  filled: "",
};

const panelBase =
  "flex min-h-0 w-full flex-col overflow-clip bg-surface-elevated-02 " +
  "md:max-w-lg md:rounded-max md:shadow-modal";

const panelTypes: Record<BottomSheetType, string> = {
  floating: "rounded-max",
  filled: "rounded-t-max",
};

const panelHeights: Record<BottomSheetHeight, string> = {
  flexible: "",
  fixed: "flex-1 md:flex-none",
};

export function BottomSheet({
  open,
  onClose,
  title,
  children,
  footer,
  type = "floating",
  height = "flexible",
}: BottomSheetProps): React.JSX.Element {
  const titleId = useId();
  return (
    <Overlay
      className={[overlayBase, overlayTypes[type]].join(" ")}
      labelledBy={titleId}
      onClose={onClose}
      open={open}
    >
      <div className={[panelBase, panelTypes[type], panelHeights[height]].join(" ")}>
        <SheetLayout footer={footer} onClose={onClose} title={title} titleId={titleId}>
          {children}
        </SheetLayout>
      </div>
    </Overlay>
  );
}
