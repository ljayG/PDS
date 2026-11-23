import { useEffect, useRef } from "react";

// Modal, BottomSheet가 함께 쓰는 내부 조각(dialog 껍데기). exports에 등록하지 않는다.

interface OverlayProps {
  open: boolean;
  /** 딤 클릭, Esc, 닫기 버튼에서 호출된다. 실제로 닫는 것은 `open`을 바꾸는 쪽이다. */
  onClose: () => void;
  /** 화면 전체를 덮는 `<dialog>`의 클래스. 패널 위치와 열기/닫기 전환을 정한다. */
  className: string;
  labelledBy: string;
  /** 본문 id. 열릴 때 포커스가 하단 버튼으로 가도 스크린리더가 본문(확인 문구)을 함께 읽게 한다. */
  describedBy?: string;
  children: React.ReactNode;
}

// `<dialog>`를 화면 전체 크기의 투명 컨테이너로 쓰고 그 안에 패널을 둔다. 딤 색은 ::backdrop으로 그린다.
// 전환은 starting:(@starting-style)과 transition-discrete로 처리하며, 미지원 브라우저는 전환 없이 열고 닫는다.
const overlayBase =
  "fixed inset-0 m-0 size-full max-h-none max-w-none border-0 bg-transparent p-0 open:flex " +
  "transition-[opacity,translate,overlay,display] transition-discrete duration-200 " +
  "backdrop:bg-surface-dimmed backdrop:opacity-0 backdrop:transition-[opacity,overlay,display] " +
  "backdrop:transition-discrete backdrop:duration-200 " +
  "open:backdrop:opacity-100 starting:open:backdrop:opacity-0";

// 열린 오버레이 수를 세어 마지막 하나가 닫힐 때만 스크롤을 푼다(닫는 순서가 여는 순서와 달라도 된다).
// modal, bottom-sheet 번들이 이 모듈을 각각 포함하므로 카운터는 모듈 변수가 아니라 <html>에 둔다.
function lockScroll(): () => void {
  const root = document.documentElement;
  const count = Number(root.dataset.overlayLocks ?? "0");
  if (count === 0) {
    root.dataset.overlayOverflow = root.style.overflow;
    root.style.overflow = "hidden";
  }
  root.dataset.overlayLocks = String(count + 1);
  return () => {
    const next = Number(root.dataset.overlayLocks) - 1;
    if (next > 0) {
      root.dataset.overlayLocks = String(next);
      return;
    }
    root.style.overflow = root.dataset.overlayOverflow ?? "";
    delete root.dataset.overlayLocks;
    delete root.dataset.overlayOverflow;
  };
}

export function Overlay({
  open,
  onClose,
  className,
  labelledBy,
  describedBy,
  children,
}: OverlayProps): React.JSX.Element {
  const ref = useRef<HTMLDialogElement>(null);
  const openRef = useRef(open);
  openRef.current = open;
  // 누른 곳과 뗀 곳이 모두 딤일 때만 딤 클릭으로 본다.
  // 패널 안에서 텍스트를 드래그하다 딤에서 떼면 click이 dialog에서 발생하기 때문이다.
  const pressedBackdrop = useRef(false);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  // 열려 있는 동안 뒤 페이지 스크롤을 막는다.
  useEffect(() => (open ? lockScroll() : undefined), [open]);

  return (
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions -- 딤 클릭은 보조 수단이고 키보드는 Esc(onCancel)가 같은 동작을 한다
    <dialog
      aria-describedby={describedBy}
      aria-labelledby={labelledBy}
      className={`${overlayBase} ${className}`}
      // Esc: 브라우저가 바로 닫지 않게 막고 onClose로 넘긴다.
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (pressedBackdrop.current && event.target === event.currentTarget) onClose();
        pressedBackdrop.current = false;
      }}
      // 브라우저가 cancel을 막지 못하고 스스로 닫은 경우(Chromium에서 Esc 연타) 상태를 맞춘다.
      onClose={() => {
        if (openRef.current) onClose();
      }}
      onPointerDown={(event) => {
        pressedBackdrop.current = event.target === event.currentTarget;
      }}
      ref={ref}
    >
      {children}
    </dialog>
  );
}
