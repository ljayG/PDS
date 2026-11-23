"use client";

import { useId } from "react";
import { Overlay } from "./overlay";
import { SheetLayout } from "./sheet-layout";

/**
 * message: 이미지(48px, 선택)와 가운데 정렬 문구, 가로 버튼 두 개.
 * contents: 제목 아래 왼쪽 정렬 본문, 이미지(높이 160px, 선택), 세로 버튼.
 * full: 화면 전체. 헤더(제목+닫기), 본문, 하단 버튼. 구조는 BottomSheet와 같다(Figma에 없는 추가 형태).
 */
export type ModalType = "message" | "contents" | "full";

interface ModalBaseProps {
  open: boolean;
  /** 딤 클릭, Esc, 닫기 버튼(full)에서 호출된다. `open`을 false로 바꿔 닫는다. */
  onClose: () => void;
  title: React.ReactNode;
  /** message, contents에서는 제목 아래 문구, full에서는 본문(스크롤 영역)이다. */
  children?: React.ReactNode;
}

/**
 * `footer`에는 `Button`들을 바로 넘긴다. 배치는 type이 정한다.
 * message: 가로로 나눠 채움. contents: 세로, 첫 버튼만 전체 폭.
 * full: 첫 버튼은 내용 폭, 나머지는 남은 폭(버튼이 하나면 전체 폭). 헤더는 고정, 본문만 스크롤.
 *
 * message, contents는 닫기(X) 버튼이 없어 `footer`가 필수다(딤 클릭과 Esc만으로는
 * 모바일 스크린리더 사용자가 닫기 어렵다). full은 헤더에 닫기 버튼이 있어 `footer`를 생략할 수 있다.
 */
export type ModalProps = ModalBaseProps &
  (
    | {
        type?: "message" | "contents";
        /** 이미지 요소(img 등). message는 48x48, contents는 전체 폭 x 160으로 맞춘다. */
        image?: React.ReactNode;
        footer: React.ReactNode;
      }
    | { type: "full"; image?: undefined; footer?: React.ReactNode }
  );

// 값은 Figma PDS_v2 Modal 기준(모바일 390). 최소 높이(패널 196, 이미지+문구 64)도 Figma 값이다.
// 데스크톱 최대 너비(384px)는 Figma 정의가 없어 추가했다.
// 제목은 Figma heading/small(18px)이라 크기가 같은 text-heading-xsmall을 쓴다.
// message, contents의 하단은 ButtonGroup을 쓰지 않는다(ButtonGroup의 좌우 padding 16이 패널 padding 24에 더해진다).
const fade = "opacity-0 open:opacity-100 starting:open:opacity-0";

const overlays: Record<"message" | "contents", string> = {
  message: `items-center justify-center px-12 ${fade}`,
  contents: `items-center justify-center px-6 ${fade}`,
};

const panel =
  "flex max-h-full min-h-49 w-full max-w-sm flex-col justify-center-safe gap-6 overflow-y-auto " +
  "rounded-max bg-surface-elevated-03 p-6 shadow-modal";

const footers: Record<"message" | "contents", string> = {
  message: "flex gap-2 [&>*]:min-w-0 [&>*]:flex-1",
  contents: "flex flex-col items-center gap-4 [&>*:first-child]:w-full",
};

export function Modal({
  open,
  onClose,
  type = "message",
  title,
  image,
  footer,
  children,
}: ModalProps): React.JSX.Element {
  const titleId = useId();
  const bodyId = useId();

  if (type === "full") {
    return (
      <Overlay className={fade} labelledBy={titleId} onClose={onClose} open={open}>
        <div className="flex size-full flex-col bg-surface-elevated-02">
          <SheetLayout footer={footer} onClose={onClose} title={title} titleId={titleId}>
            {children}
          </SheetLayout>
        </div>
      </Overlay>
    );
  }

  const isMessage = type === "message";
  const text = (
    <div className="flex flex-col gap-2">
      <h2
        className="truncate text-center text-heading-xsmall font-semibold text-text-basic"
        id={titleId}
      >
        {title}
      </h2>
      {children ? (
        <div className={`text-body-medium text-text-subtle ${isMessage ? "text-center" : ""}`} id={bodyId}>
          {children}
        </div>
      ) : null}
    </div>
  );

  return (
    // 본문(aria-describedby)은 확인 문구인 message만 연결한다. contents·full은 긴 글이나 목록이 올 수 있어
    // 열릴 때 전부 이어 읽히면 장황하다.
    <Overlay
      className={overlays[type]}
      describedBy={isMessage && children ? bodyId : undefined}
      labelledBy={titleId}
      onClose={onClose}
      open={open}
    >
      <div className={panel}>
        <div className="flex min-h-16 flex-col items-center gap-4">
          {isMessage && image ? (
            <div className="mt-4 flex size-12 [&>*]:size-full [&>*]:object-cover">{image}</div>
          ) : null}
          {text}
          {!isMessage && image ? (
            <div className="flex h-40 w-full [&>*]:size-full [&>*]:object-cover">{image}</div>
          ) : null}
        </div>
        <div className={footers[type]}>{footer}</div>
      </div>
    </Overlay>
  );
}
