"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
} from "react";

export type ToastPosition = "top" | "bottom";
export type ToastType = "dark" | "light";

interface ToastViewportContextValue {
  position: ToastPosition;
  /** 토스트가 열릴 때 부른다. 나중에 열린 모달보다 위에 오도록 top layer에 다시 올린다. */
  raise: () => void;
}

const ToastViewportContext = createContext<ToastViewportContextValue | null>(
  null,
);

export interface ToastViewportProps {
  /** 화면 위 또는 아래 가운데. 기본 bottom. */
  position?: ToastPosition;
  /** Toast들. 쌓이는 순서는 children 순서다. */
  children: React.ReactNode;
}

// 값은 Figma PDS_v2 Toast(11389:81764) 샘플 기준: 화면 끝에서 40, 가로 가운데, 토스트 사이 12.
// Figma 정의가 없어 정한 것: 좌우 여백 20(긴 문구는 이 안에서 말줄임).
// top layer(Popover API)에 올려 열린 Modal, BottomSheet 위에도 보인다. 미지원 브라우저는 fixed로만 뜬다.
// UA의 popover 기본값(inset 0, margin auto, 테두리, 배경, padding, 너비)은 클래스로 덮는다.
const viewportBase =
  "pointer-events-none fixed inset-x-0 z-50 m-0 flex w-auto flex-col items-center gap-3 " +
  "overflow-visible border-0 bg-transparent px-5 py-0";

const viewportPositions: Record<ToastPosition, string> = {
  top: "top-10 bottom-auto",
  bottom: "top-auto bottom-10",
};

/**
 * 토스트를 화면에 띄우는 자리. 화면에 하나 두고 그 안에 `Toast`를 넣는다.
 * 목록(추가, 삭제, 순서, 개수)은 쓰는 쪽이 관리한다.
 */
export function ToastViewport({
  position = "bottom",
  children,
}: ToastViewportProps): React.JSX.Element {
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

  // ref만 쓰므로 한 번 만들어 둔다. Toast의 effect가 이 함수 때문에 다시 돌지 않는다.
  const raise = useCallback((): void => {
    const viewport = ref.current;
    if (!viewport?.matches(":popover-open")) return;
    viewport.hidePopover();
    viewport.showPopover();
  }, []);

  return (
    <ToastViewportContext.Provider value={{ position, raise }}>
      {/* 처음부터 있는 live region이어야 안에 새로 들어온 문구를 스크린리더가 읽는다.
          role="status"에 polite가 들어 있지만 Figma 가이드대로 aria-live도 명시한다. */}
      <div
        aria-live="polite"
        className={`${viewportBase} ${viewportPositions[position]}`}
        ref={ref}
        role="status"
      >
        {children}
      </div>
    </ToastViewportContext.Provider>
  );
}

export interface ToastProps {
  /** false가 되면 사라진다. 사라지는 전환을 보이려면 바로 빼지 말고 false로 둔다. */
  open: boolean;
  /** `duration`이 지나면 호출된다. `open`을 false로 바꿔 닫는다. */
  onClose: () => void;
  /** 열려 있는 시간(ms). 기본 3000. */
  duration?: number;
  type?: ToastType;
  /** 문구 앞 아이콘(svg, 24px, Figma `image` 슬롯). 장식으로 처리한다. */
  icon?: React.ReactNode;
  /** 한 줄 문구. 넘치면 말줄임한다. */
  children: React.ReactNode;
}

// 값은 Figma PDS_v2 Toast 기준: 최소 너비 240, 위아래 16, 좌우 24, 아이콘과 문구 사이 12, 알약형, 15px SemiBold 한 줄.
// dark는 surface-inverse 배경에 그림자 없음, light는 surface-elevated-03 배경에 shadow3.
// Figma의 dark backdrop-blur(2px)는 배경이 불투명해 보이지 않으므로 넣지 않았다.
// Figma 정의가 없어 정한 것: 0.2초 동안 투명도와 위치(8px)가 바뀌며 나타나고 사라진다. 기본 노출 3초(가이드 3~5초).
const toastBase =
  "pointer-events-auto min-w-60 max-w-full items-center justify-center gap-3 rounded-full px-6 py-4 " +
  "transition-[opacity,translate,display] transition-discrete duration-200 motion-reduce:transition-none";

const types: Record<ToastType, string> = {
  dark: "bg-surface-inverse text-text-basic-inverse",
  light: "bg-surface-elevated-03 text-text-basic shadow-toast",
};

// 나타날 때 화면 끝 쪽에서 들어오고 사라질 때 그쪽으로 나간다.
const motions: Record<ToastPosition, { shown: string; hidden: string }> = {
  top: {
    shown: "flex translate-y-0 opacity-100 starting:-translate-y-2 starting:opacity-0",
    hidden: "hidden -translate-y-2 opacity-0",
  },
  bottom: {
    shown: "flex translate-y-0 opacity-100 starting:translate-y-2 starting:opacity-0",
    hidden: "hidden translate-y-2 opacity-0",
  },
};

/**
 * 잠시 보였다가 저절로 사라지는 짧은 알림(Figma toast). 누를 수 있는 요소는 없다.
 * `ToastViewport` 안에 넣으면 화면에 뜨고, 밖에 두면 그 자리에 그려진다(문서, 샘플용).
 */
export function Toast({
  open,
  onClose,
  duration = 3000,
  type = "dark",
  icon,
  children,
}: ToastProps): React.JSX.Element {
  const viewport = useContext(ToastViewportContext);
  const motion = motions[viewport?.position ?? "bottom"];
  // onClose는 렌더마다 새 함수일 수 있어 ref로 둔다. 타이머는 open, duration이 바뀔 때만 다시 건다.
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const raise = viewport?.raise;

  useEffect(() => {
    if (!open) return;
    raise?.();
    const timer = setTimeout(() => {
      onCloseRef.current();
    }, duration);
    return () => {
      clearTimeout(timer);
    };
  }, [open, duration, raise]);

  return (
    <div
      className={`${toastBase} ${types[type]} ${open ? motion.shown : motion.hidden}`}
    >
      {icon ? (
        <span
          aria-hidden="true"
          className="inline-flex size-6 shrink-0 [&>svg]:size-full"
        >
          {icon}
        </span>
      ) : null}
      <p className="min-w-0 truncate text-center text-body-small font-semibold">
        {children}
      </p>
    </div>
  );
}
