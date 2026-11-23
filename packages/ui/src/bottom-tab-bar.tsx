"use client";

import { useEffect, useRef } from "react";
import type { IconData } from "@acme/icons";
import { Icon } from "./icon";

export interface BottomTabBarProps {
  /** BottomTabLink들. 3~5개(Figma 가이드: 최대 5개). */
  children: React.ReactNode;
  /** 내비게이션의 이름(예: "주 메뉴"). 화면에 제목이 있으면 대신 aria-labelledby를 쓴다. */
  "aria-label"?: string;
  "aria-labelledby"?: string;
  /** 화면 하단에 고정한다. 기본 true. 다른 레이아웃 안에 그대로 두려면 false. */
  fixed?: boolean;
  /** 여백 같은 레이아웃용이다. */
  className?: string;
}

/**
 * 화면 맨 아래에서 앱의 주요 메뉴로 이동하는 내비게이션(Figma bottom_tap_bar).
 * 항목은 링크(`BottomTabLink`)이고 지금 보고 있는 페이지는 `current`로 표시한다.
 * 기본으로 화면 하단에 고정된다. 바가 본문 끝을 가리지 않도록 본문 아래에 바 높이(72px)와
 * `env(safe-area-inset-bottom)`만큼 여백을 둔다.
 * 바 아래에는 홈 인디케이터를 피하는 safe area 여백이 붙는다(iOS에서 쓰려면 viewport 메타에 `viewport-fit=cover`가 필요하다).
 */
export function BottomTabBar({
  children,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
  fixed = true,
  className,
}: BottomTabBarProps): React.JSX.Element {
  const navRef = useRef<HTMLElement>(null);

  // 고정된 바 위에서 휠을 굴려도 뒤의 페이지가 스크롤되지 않게 한다.
  // React의 onWheel은 passive라 기본 동작을 막을 수 없어 직접 단다. 터치 끌기는 touch-none으로 막는다.
  useEffect(() => {
    const nav = navRef.current;
    if (!nav || !fixed) return;
    const stop = (event: WheelEvent): void => {
      event.preventDefault();
    };
    nav.addEventListener("wheel", stop, { passive: false });
    return () => {
      nav.removeEventListener("wheel", stop);
    };
  }, [fixed]);

  return (
    <nav
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledby}
      className={[base, fixed ? fixedClass : "", className].filter(Boolean).join(" ")}
      ref={navRef}
    >
      <ul className="flex">{children}</ul>
    </nav>
  );
}

// 값은 Figma PDS_v2_leejw Bottom Tab Bar(bar 4932:97733, 항목 4932:91874) 기준.
// 바: 흰 배경(surface-elevated-01), 테두리·그림자 없음. 항목은 폭을 똑같이 나누고 높이 72.
// 항목: 아이콘 24, 아이콘과 라벨 사이 4, 좌우 4, 라벨 15px. 선택은 primary 색 + SemiBold, 아니면 회색 + Regular.
// hover, pressed는 radius 16의 primary-hover/pressed 배경(Figma atomic).
// Figma 정의가 없어 정한 것:
// - Figma의 홈 인디케이터 영역(21px, 회색 막대)은 OS가 그리는 것이라 그리지 않고 safe area 여백(env)으로 둔다.
// - Figma는 위아래 12에 라벨 줄 높이(22.5)를 더하면 72를 넘는다. 높이 72를 지키고 내용을 세로 가운데에 둔다.
// - hover, pressed 배경은 모든 항목에 주고, 글자·아이콘 색은 선택 여부를 따른다(Tabs와 같다).
// - 라벨이 길면 한 줄로 말줄임한다. 아이콘 모양은 바꾸지 않고 색만 바꾼다(Figma와 같다).
// - 포커스는 브라우저 기본 링을 쓴다. disabled, 배지는 Figma에 정의가 없어 만들지 않았다.
// - 하단 고정의 z-index는 10. Select 계열 드롭다운(z-20)보다 아래, Modal·BottomSheet·토스트는 top layer라 항상 위다.
const base = "bg-surface-elevated-01 pb-[env(safe-area-inset-bottom)]";
// - 하단 고정일 때 바 위의 휠, 터치 끌기로는 페이지가 스크롤되지 않는다(사용자 요청).
const fixedClass = "fixed inset-x-0 bottom-0 z-10 touch-none";

const link =
  "flex h-18 flex-col items-center justify-center gap-1 rounded-max px-1 text-label-small " +
  "hover:bg-action-primary-hover active:bg-action-primary-pressed";

export interface BottomTabLinkProps {
  /** 이동할 주소. 신뢰할 수 없는 값(사용자 입력, 외부 데이터)에서 온 주소는 쓰는 쪽에서 검증한다(javascript: 등). React 19는 javascript: 주소를 막지만 React 18은 그대로 렌더한다. */
  href: string;
  /** 아이콘 데이터(`@acme/icons`). 라벨이 이름이 되므로 아이콘은 장식으로 둔다. */
  icon: IconData;
  /** 메뉴 이름. */
  children: React.ReactNode;
  /** 지금 보고 있는 페이지면 true. 선택 모양이 되고 aria-current="page"로 알린다. */
  current?: boolean;
  /** 앱의 라우터로 이동하려면 여기서 기본 동작을 막고 이동한다(예: Next.js `router.push`). */
  onClick?: React.MouseEventHandler<HTMLAnchorElement>;
  /** 여백 같은 레이아웃용이다. */
  className?: string;
}

/** BottomTabBar 안의 메뉴 하나. */
export function BottomTabLink({
  href,
  icon,
  children,
  current = false,
  onClick,
  className,
}: BottomTabLinkProps): React.JSX.Element {
  return (
    <li className="min-w-0 flex-1">
      <a
        aria-current={current ? "page" : undefined}
        className={[
          link,
          current ? "font-semibold text-text-primary" : "text-text-subtler",
          className,
        ]
          .filter(Boolean)
          .join(" ")}
        href={href}
        onClick={onClick}
      >
        <Icon
          className={current ? "text-icon-primary" : "text-icon-gray-fill"}
          icon={icon}
          size={24}
        />
        <span className="max-w-full truncate">{children}</span>
      </a>
    </li>
  );
}
