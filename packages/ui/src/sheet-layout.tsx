import { ButtonGroup } from "./button-group";
import { ButtonIcon } from "./button-icon";
import { closeIconPath } from "./icon-paths";

// BottomSheet와 Modal type="full"이 함께 쓰는 헤더, 본문, 하단 영역. exports에 등록하지 않는다.

interface SheetLayoutProps {
  title: React.ReactNode;
  titleId: string;
  onClose: () => void;
  /** 하단 버튼(`Button`들). 생략하면 하단 영역을 그리지 않는다. */
  footer?: React.ReactNode;
  children?: React.ReactNode;
}

// Figma PDS_v2 bottom_sheet__atomic(Type=title), 본문, 하단 button__group(split). 부모는 flex-col 패널이다.
// Figma 정의가 없어 추가한 것:
// - 본문만 스크롤(헤더와 하단은 고정), 하단 영역이 없을 때 본문 아래 여백 24, 버튼이 하나면 전체 폭.
// - 하단 영역 위 10px 그라데이션. 스크롤되는 내용이 버튼 영역 아래로 자연스럽게 사라진다.
//   색은 패널 배경(bg-surface-elevated-02, Modal full과 BottomSheet)과 같아야 한다.
//   본문 아래 padding(16)이 그라데이션보다 커서 끝까지 스크롤하면 마지막 내용은 가려지지 않는다.
const footerGradient =
  "before:pointer-events-none before:absolute before:inset-x-0 before:bottom-full before:h-2.5 " +
  "before:bg-linear-to-t before:from-surface-elevated-02 before:to-transparent";

export function SheetLayout({
  title,
  titleId,
  onClose,
  footer,
  children,
}: SheetLayoutProps): React.JSX.Element {
  return (
    <>
      <div className="flex shrink-0 items-center gap-4 pt-5 pr-2 pl-5">
        <h2
          className="min-w-0 flex-1 truncate text-heading-small font-semibold text-text-basic"
          id={titleId}
        >
          {title}
        </h2>
        <ButtonIcon aria-label="닫기" onClick={onClose} size="large">
          <CloseIcon />
        </ButtonIcon>
      </div>
      <div
        className={`min-h-0 flex-1 overflow-y-auto px-4 pt-4 ${footer ? "pb-4" : "pb-6"}`}
      >
        {children}
      </div>
      {footer ? (
        <ButtonGroup
          className={`relative shrink-0 pt-2 pb-6 [&>*:only-child]:flex-1 ${footerGradient}`}
          type="split"
        >
          {footer}
        </ButtonGroup>
      ) : null}
    </>
  );
}

// Figma icon/close(24x24), 색은 color/icon/gray.
function CloseIcon(): React.JSX.Element {
  return (
    <svg aria-hidden="true" className="text-icon-gray" fill="none" viewBox="0 0 24 24">
      <path
        clipRule="evenodd"
        d={closeIconPath}
        fill="currentColor"
        fillRule="evenodd"
      />
    </svg>
  );
}
