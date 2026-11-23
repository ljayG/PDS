"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { arrowRight } from "@acme/icons";
import { ButtonIcon } from "./button-icon";
import { ButtonText } from "./button-text";
import { Icon } from "./icon";
import {
  noticeMotions,
  noticeTransition,
  noticeViewportBase,
  noticeViewportPositions,
  useTopLayer,
} from "./notice-viewport";
import type { NoticePosition } from "./notice-viewport";

export type SnackbarPosition = NoticePosition;

interface SnackbarViewportContextValue {
  position: SnackbarPosition;
  /** 스낵바가 열릴 때 부른다. 나중에 열린 모달보다 위에 오도록 top layer에 다시 올린다. */
  raise: () => void;
}

const SnackbarViewportContext =
  createContext<SnackbarViewportContextValue | null>(null);

export interface SnackbarViewportProps {
  /** 화면 위 또는 아래 가운데. 기본 bottom(Figma 가이드). */
  position?: SnackbarPosition;
  /** Snackbar. Figma 가이드대로 한 번에 하나만 넣는다. */
  children: React.ReactNode;
}

/**
 * 스낵바를 화면에 띄우는 자리. 화면에 하나 두고 그 안에 `Snackbar`를 넣는다.
 * 위치, 좌우 여백, top layer 처리는 Toast와 같다(notice-viewport.tsx).
 * 액션이 있는 스낵바는 모달(Modal, BottomSheet)을 닫은 뒤에 띄운다. `showModal()`로 열린 모달의 바깥은
 * 비활성(inert)이라, 스낵바가 모달 위에 보여도 누르거나 포커스할 수 없고 스크린리더가 읽지 않을 수 있다.
 */
export function SnackbarViewport({
  position = "bottom",
  children,
}: SnackbarViewportProps): React.JSX.Element {
  const { ref, raise } = useTopLayer();

  return (
    <SnackbarViewportContext.Provider value={{ position, raise }}>
      {/* 처음부터 있는 live region이어야 안에 새로 들어온 내용을 스크린리더가 읽는다.
          Figma 가이드는 role="alert"지만, 작업 결과 알림은 급한 경고가 아니라 읽던 내용을 끊지 않는 status(polite)로 둔다(사용자 결정). */}
      <div
        aria-live="polite"
        className={`${noticeViewportBase} ${noticeViewportPositions[position]}`}
        ref={ref}
        role="status"
      >
        {children}
      </div>
    </SnackbarViewportContext.Provider>
  );
}

export interface SnackbarAction {
  /** button: 텍스트 버튼, arrow: 화살표 아이콘 버튼. */
  type: "button" | "arrow";
  /** button은 버튼 글자, arrow는 버튼 이름(aria-label). */
  label: string;
  /** 누르면 호출된 뒤 스낵바가 닫힌다(onClose). */
  onClick: () => void;
}

export interface SnackbarProps {
  /** false가 되면 사라진다. 사라지는 전환을 보이려면 바로 빼지 말고 false로 둔다. */
  open: boolean;
  /** `duration`이 지나거나 액션을 누르면 호출된다. `open`을 false로 바꿔 닫는다. */
  onClose: () => void;
  /**
   * 열려 있는 시간(ms). null이면 저절로 닫히지 않는다. 마우스가 올라가 있거나 포커스가 안에 있으면 멈춘다.
   * 생략하면 5000이고, 액션이 있으면 저절로 닫히지 않는다(액션을 누를 시간을 제한하지 않는다, WCAG 2.2.1).
   */
  duration?: number | null;
  /** 제목. 길면 줄바꿈한다. */
  title: React.ReactNode;
  /** 설명. 최대 2줄, 넘치면 말줄임한다. */
  description?: React.ReactNode;
  /** 왼쪽 이미지(48px, Figma `image` 슬롯). 예: `Avatar` medium. */
  image?: React.ReactNode;
  /** 오른쪽 액션(Figma Additional Elements). 생략하면 없다. */
  action?: SnackbarAction;
}

// 값은 Figma PDS_v2 Snackbar(11389:82415) 기준: padding 20, 요소 사이 16, radius 16, 테두리 1px neutral-light,
// surface-elevated-03 배경, shadow3(Toast light와 같은 --shadow-toast). 제목 16px SemiBold, 설명 15px 최대 2줄.
// 액션: 텍스트 버튼은 ButtonText medium primary, 화살표는 ButtonIcon ghost small(32).
// Figma 화살표 아이콘은 24px이지만 ButtonIcon small 기준(20px)을 따른다.
// Figma 정의가 없어 정한 것:
// - 폭은 좌우 20 여백 안에서 꽉 채우고 최대 350(390 화면 기준 시안 폭).
// - 기본 노출 5초(Toast 3초보다 길게). 액션이 있으면 기본으로 저절로 닫지 않는다(사용자 결정, WCAG 2.2.1).
//   마우스·포커스가 있으면 멈췄다가 벗어나면 처음부터 다시 잰다.
// - 액션을 누르면 닫힌다. 닫기(X) 버튼은 없다(Figma).
const snackbarBase =
  "pointer-events-auto w-full max-w-87.5 items-center gap-4 rounded-max border border-border-neutral-light " +
  "bg-surface-elevated-03 p-5 shadow-toast";

/**
 * 작업 결과를 알리고 바로 할 수 있는 액션 하나를 주는 알림(Figma snackbar).
 * `SnackbarViewport` 안에 넣으면 화면에 뜨고, 밖에 두면 그 자리에 그려진다(문서, 샘플용).
 */
export function Snackbar({
  open,
  onClose,
  duration,
  title,
  description,
  image,
  action,
}: SnackbarProps): React.JSX.Element {
  const viewport = useContext(SnackbarViewportContext);
  const motion = noticeMotions[viewport?.position ?? "bottom"];
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  // onClose는 렌더마다 새 함수일 수 있어 ref로 둔다. 타이머는 open, timeout(duration·액션 유무), 멈춤이 바뀔 때만 다시 건다.
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const raise = viewport?.raise;
  const paused = hovered || focused;
  let timeout: number | null = duration ?? 5000;
  if (duration === undefined && action) timeout = null;

  useEffect(() => {
    if (open) {
      raise?.();
      return;
    }
    // 숨겨지면 pointerleave, blur가 오지 않을 수 있어 닫힐 때 멈춤을 푼다.
    setHovered(false);
    setFocused(false);
  }, [open, raise]);

  useEffect(() => {
    if (!open || paused || timeout === null) return;
    const timer = setTimeout(() => {
      onCloseRef.current();
    }, timeout);
    return () => {
      clearTimeout(timer);
    };
  }, [open, paused, timeout]);

  const handleAction = (): void => {
    action?.onClick();
    onClose();
  };

  return (
    <div
      className={`${snackbarBase} ${noticeTransition} ${open ? motion.shown : motion.hidden}`}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setFocused(false);
        }
      }}
      onFocus={() => {
        setFocused(true);
      }}
      onPointerEnter={() => {
        setHovered(true);
      }}
      onPointerLeave={() => {
        setHovered(false);
      }}
    >
      {image ? <div className="shrink-0">{image}</div> : null}
      <div className="flex min-w-0 flex-1 flex-col">
        <p className="break-keep text-body-medium font-semibold text-text-basic">
          {title}
        </p>
        {description ? (
          <p className="line-clamp-2 text-body-small text-text-subtle">
            {description}
          </p>
        ) : null}
      </div>
      {action?.type === "button" ? (
        <ButtonText
          className="shrink-0"
          onClick={handleAction}
          size="medium"
          variant="primary"
        >
          {action.label}
        </ButtonText>
      ) : null}
      {action?.type === "arrow" ? (
        <ButtonIcon
          aria-label={action.label}
          className="shrink-0"
          onClick={handleAction}
          size="small"
          variant="ghost"
        >
          <Icon className="text-icon-gray" icon={arrowRight} />
        </ButtonIcon>
      ) : null}
    </div>
  );
}
