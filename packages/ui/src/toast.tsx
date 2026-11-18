"use client";

import { createContext, useContext, useEffect, useRef } from "react";
import {
  noticeMotions,
  noticeTransition,
  noticeViewportBase,
  noticeViewportPositions,
  useTopLayer,
} from "./notice-viewport";
import type { NoticePosition } from "./notice-viewport";

export type ToastPosition = NoticePosition;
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

/**
 * 토스트를 화면에 띄우는 자리. 화면에 하나 두고 그 안에 `Toast`를 넣는다.
 * 목록(추가, 삭제, 순서, 개수)은 쓰는 쪽이 관리한다.
 * 위치, 여백, top layer는 notice-viewport.tsx. 토스트 사이 12(gap-3)는 Figma PDS_v2 Toast(11389:81764) 샘플 기준.
 */
export function ToastViewport({
  position = "bottom",
  children,
}: ToastViewportProps): React.JSX.Element {
  const { ref, raise } = useTopLayer();

  return (
    <ToastViewportContext.Provider value={{ position, raise }}>
      {/* 처음부터 있는 live region이어야 안에 새로 들어온 문구를 스크린리더가 읽는다.
          role="status"에 polite가 들어 있지만 Figma 가이드대로 aria-live도 명시한다. */}
      <div
        aria-live="polite"
        className={`${noticeViewportBase} gap-3 ${noticeViewportPositions[position]}`}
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
// Figma 정의가 없어 정한 것: 나타나고 사라지는 전환(notice-viewport.tsx). 기본 노출 3초(가이드 3~5초).
const toastBase =
  "pointer-events-auto min-w-60 max-w-full items-center justify-center gap-3 rounded-full px-6 py-4";

const types: Record<ToastType, string> = {
  dark: "bg-surface-inverse text-text-basic-inverse",
  light: "bg-surface-elevated-03 text-text-basic shadow-toast",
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
  const motion = noticeMotions[viewport?.position ?? "bottom"];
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
      className={`${toastBase} ${noticeTransition} ${types[type]} ${open ? motion.shown : motion.hidden}`}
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
