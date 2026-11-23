"use client";

import { useEffect, useRef, useState } from "react";
import { arrowRight, ellipsisHorizontal, homeFill } from "@acme/icons";
import { Icon } from "./icon";

export interface BreadcrumbItem {
  /** 항목 이름. */
  label: string;
  /** 이동할 주소. 마지막 항목(현재 페이지)을 빼고는 꼭 준다(없으면 키보드로 이동할 수 없다). 신뢰할 수 없는 값(사용자 입력, 외부 데이터)에서 온 주소는 쓰는 쪽에서 검증한다(javascript: 등). React 19는 javascript: 주소를 막지만 React 18은 그대로 렌더한다. */
  href?: string;
  /** 앱의 라우터로 이동하려면 여기서 기본 동작을 막고 이동한다(예: Next.js `router.push`). */
  onClick?: React.MouseEventHandler<HTMLAnchorElement>;
}

export interface BreadcrumbProps {
  /** 홈부터 현재 페이지까지의 경로. 첫 항목은 홈 아이콘과 함께, 마지막 항목은 현재 페이지(링크 아님)로 그린다. */
  items: BreadcrumbItem[];
  /** 내비게이션의 이름. 기본 "현재 위치". */
  "aria-label"?: string;
  /** 여백 같은 레이아웃용이다. */
  className?: string;
}

// 값은 Figma PDS_v2_leejw breadcrumb(342:41806), breadcrumb__atomic(340:31501) 기준.
// 항목: 높이 24, 좌우 4, 아이콘과 글자 사이 4, radius xsmall(6), 15px 밑줄, text-basic.
// hover, pressed는 배경만 action-neutral-hover/pressed. 구분자는 icon/arrow-right 16(icon-gray), 항목 사이 4.
// Figma 정의가 없어 정한 것(사용자 확인):
// - 마지막 항목(현재 페이지)은 링크가 아닌 글자(밑줄과 hover 배경 없음)로 두고 aria-current="page"로 알린다.
// - 경로가 6개 이상(홈 + 5단계 이상, Figma "5 or more")이면 홈 › … › 현재 페이지로 줄인다.
//   …을 누르면 숨은 항목이 그 자리에 모두 펼쳐지고, 포커스는 펼쳐진 첫 링크로 옮긴다. 경로가 바뀌면 다시 접는다.
// - 폭이 모자라면 줄을 바꾼다. 항목 하나가 한 줄보다 길면 말줄임한다(Figma 글자의 ellipsis).
// - 포커스는 브라우저 기본 링을 쓴다.
const MAX_VISIBLE = 5;

const box = "inline-flex h-6 min-w-0 items-center gap-1 rounded-xsmall px-1";
const action = "hover:bg-action-neutral-hover active:bg-action-neutral-pressed";
const text = "text-body-small text-text-basic";
const link = `${box} ${action} ${text} underline decoration-from-font`;

/**
 * 현재 페이지의 위치를 홈부터 계층으로 보여 주는 내비게이션(Figma breadcrumb).
 * 계층이 깊은 화면에 쓴다. 2단계 이하인 단순한 화면은 뒤로가기만으로 충분하다(Figma 가이드).
 */
export function Breadcrumb({
  items,
  "aria-label": ariaLabel = "현재 위치",
  className,
}: BreadcrumbProps): React.JSX.Element {
  const [expanded, setExpanded] = useState(false);
  const firstHiddenRef = useRef<HTMLAnchorElement>(null);

  // 화면을 다시 그리지 않는 라우팅에서 경로가 바뀌면 펼친 상태를 접는다.
  const path = items.map((item) => `${item.label}\n${item.href ?? ""}`).join("\n\n");
  const [prevPath, setPrevPath] = useState(path);
  if (path !== prevPath) {
    setPrevPath(path);
    setExpanded(false);
  }

  // expanded는 … 버튼을 눌러야만 true가 된다.
  useEffect(() => {
    if (expanded) firstHiddenRef.current?.focus();
  }, [expanded]);

  const lastIndex = items.length - 1;

  const renderItem = (item: BreadcrumbItem, index: number): React.JSX.Element => {
    const content = (
      <>
        {index === 0 ? (
          <Icon className="shrink-0 text-icon-gray" icon={homeFill} size={16} />
        ) : null}
        <span className="truncate">{item.label}</span>
      </>
    );
    return (
      <li className="flex min-w-0 max-w-full items-center gap-1" key={index}>
        {index > 0 ? <Separator /> : null}
        {index === lastIndex ? (
          <span aria-current="page" className={`${box} ${text}`}>
            {content}
          </span>
        ) : (
          <a
            className={link}
            href={item.href}
            onClick={item.onClick}
            ref={index === 1 ? firstHiddenRef : undefined}
          >
            {content}
          </a>
        )}
      </li>
    );
  };

  return (
    <nav aria-label={ariaLabel} className={className}>
      <ol className="flex flex-wrap items-center gap-1">
        {!expanded && items.length > MAX_VISIBLE ? (
          <>
            {renderItem(items[0], 0)}
            <li className="flex items-center gap-1">
              <Separator />
              <button
                aria-label="숨은 경로 보기"
                className={`${box} ${action} cursor-pointer`}
                onClick={() => {
                  setExpanded(true);
                }}
                type="button"
              >
                <Icon className="text-icon-gray" icon={ellipsisHorizontal} size={16} />
              </button>
            </li>
            {renderItem(items[lastIndex], lastIndex)}
          </>
        ) : (
          items.map(renderItem)
        )}
      </ol>
    </nav>
  );
}

function Separator(): React.JSX.Element {
  return <Icon className="shrink-0 text-icon-gray" icon={arrowRight} size={16} />;
}
