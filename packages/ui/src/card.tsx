"use client";

import { useId } from "react";

export type CardSize = "xsmall" | "small" | "medium" | "large" | "xlarge";

interface CardBaseProps {
  size?: CardSize;
  /** 맨 위 이미지(img 등). 카드 폭에 맞춰 늘어난다. */
  image?: React.ReactNode;
  /** 이미지 아래 줄(Badge 등). 가로로 나열한다. */
  top?: React.ReactNode;
  /** 제목. 한 줄을 넘으면 말줄임한다. */
  title?: React.ReactNode;
  /** 제목 요소. 페이지의 제목 단계에 맞춰 고른다. 기본 h3. */
  titleAs?: "h2" | "h3" | "h4" | "p";
  /** 제목 오른쪽(예: "더보기" ButtonText). 카드 전체가 링크·버튼이면 넣지 않는다. */
  action?: React.ReactNode;
  /** 제목 아래 설명. 세 줄을 넘으면 말줄임한다. */
  description?: React.ReactNode;
  /** 본문(List, DataCell 등). */
  children?: React.ReactNode;
  /** 맨 아래(예: 버튼). 카드 전체가 링크·버튼이면 넣지 않는다. */
  footer?: React.ReactNode;
  /** 여백, 너비, 배치 같은 레이아웃용이다. 크기와 색은 props로 바꾼다. */
  className?: string;
}

/**
 * 관련 정보를 하나로 묶는 카드(Figma card_container).
 * `href`나 `onClick`을 주면 카드 전체를 누를 수 있다(가이드: 카드 전체를 눌러 상세로 이동).
 * - `href`: 카드 전체가 링크(a)다.
 * - `onClick`: 버튼 안에는 제목·문단 같은 블록 요소를 넣을 수 없어, 카드 위에 투명 버튼을 겹치고 제목을 버튼 이름으로 쓴다. 그래서 `title`이 필수다.
 * 두 경우 모두 안에 누르는 요소(action, footer의 버튼, 링크 행 등)를 넣지 않는다. action, footer는 타입으로 막는다.
 */
export type CardProps = CardBaseProps &
  (
    | {
        /** 이동할 주소. 신뢰할 수 없는 값(사용자 입력, 외부 데이터)에서 온 주소는 쓰는 쪽에서 검증한다(javascript: 등). React 19는 javascript: 주소를 막지만 React 18은 그대로 렌더한다. */
        href: string;
        onClick?: React.MouseEventHandler<HTMLAnchorElement>;
        action?: never;
        footer?: never;
      }
    | {
        href?: never;
        onClick: React.MouseEventHandler<HTMLButtonElement>;
        action?: never;
        footer?: never;
        // 투명 버튼의 이름이 되므로 비울 수 없다.
        title: NonNullable<React.ReactNode>;
      }
    | { href?: never; onClick?: never }
  );

// 값은 Figma PDS_v2 Card(11431:48821) 기준. 테두리 1px, radius 16, 흰 배경, 그림자 없음, 최소 폭 120.
// 크기는 padding만 다르다(xsmall 12는 Figma 숨김 예시 값). 슬롯 사이 16, 제목과 설명 사이 12.
// 슬롯(이미지, top, 제목, 설명, action, footer)은 Figma 샘플의 숨김 레이어 기준이다.
// Figma 정의가 없어 정한 것: hover, pressed 스타일은 없고 포커스는 브라우저 기본 링, 이미지 radius는 두지 않았다.
const base =
  "flex min-w-30 flex-col gap-4 rounded-max border border-border-neutral-light bg-surface-elevated-02 text-left";

const sizes: Record<CardSize, string> = {
  xsmall: "p-3",
  small: "p-4",
  medium: "p-5",
  large: "p-6",
  xlarge: "p-8",
};

export function Card(props: CardProps): React.JSX.Element {
  const titleId = useId();
  const descriptionId = useId();
  const {
    size = "medium",
    image,
    top,
    title,
    titleAs: Title = "h3",
    action,
    description,
    children,
    footer,
    className,
  } = props;

  const content = (
    <>
      {image ? <div className="w-full [&>*]:w-full">{image}</div> : null}
      {top ? <div className="flex items-center gap-1">{top}</div> : null}
      {title || description || action ? (
        <div className="flex w-full flex-col gap-3">
          {title || action ? (
            <div className="flex items-center gap-2.5">
              {title ? (
                <Title
                  className="min-w-0 flex-1 truncate text-heading-xsmall font-semibold text-text-basic"
                  id={titleId}
                >
                  {title}
                </Title>
              ) : null}
              {action ? <div className="ml-auto shrink-0">{action}</div> : null}
            </div>
          ) : null}
          {description ? (
            <p
              className="line-clamp-3 break-keep text-body-medium text-text-subtle"
              id={descriptionId}
            >
              {description}
            </p>
          ) : null}
        </div>
      ) : null}
      {children ? <div className="w-full">{children}</div> : null}
      {footer ? <div>{footer}</div> : null}
    </>
  );

  const classes = [base, sizes[size], className].filter(Boolean).join(" ");

  if (props.href !== undefined) {
    return (
      <a className={classes} href={props.href} onClick={props.onClick}>
        {content}
      </a>
    );
  }
  if (props.onClick) {
    return (
      <div className={`relative ${classes}`}>
        {content}
        <button
          // 이름은 제목, 설명은 버튼의 보조 설명으로 읽힌다.
          aria-describedby={description ? descriptionId : undefined}
          aria-labelledby={titleId}
          className="absolute inset-0 cursor-pointer rounded-max"
          onClick={props.onClick}
          type="button"
        />
      </div>
    );
  }
  return <div className={classes}>{content}</div>;
}
