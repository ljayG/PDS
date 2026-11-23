import { chevronDown } from "@acme/icons";
import { Icon } from "./icon";

export type ListItemSize = "large" | "medium" | "small";

export interface ListProps {
  /** ListItem들. */
  children: React.ReactNode;
  /** 아이템 사이 구분선(1px). 켜면 선 위아래로 12px 여백이 생기고(목록 처음과 끝은 없음) gap은 쓰지 않는다. */
  divider?: boolean;
  /** 여백, 정렬, 아이템 간격(gap) 같은 레이아웃용이다. 구분선이 없으면 기본 간격은 없다. */
  className?: string;
}

// 값은 Figma PDS_v2 List item(11418:35342) 기준. 가이드대로 목록(ul)과 아이템(li)으로 스크린리더가 목록 구조를 알 수 있다.
// role="list"를 명시한다. 글머리 기호를 없앤 ul(list-style: none)을 Safari VoiceOver가 목록으로 알리지 않는 문제를 보정한다.
// Figma 정의가 없어 정한 것:
// - 아이템 간격은 샘플마다 12~32px로 달라 className(gap)으로 정한다.
// - 구분선은 Figma에서 숨겨져 있어 색은 border-neutral-light, 여백은 위아래 12px로 정했다.
export function List({ children, divider = false, className }: ListProps): React.JSX.Element {
  return (
    // eslint-disable-next-line jsx-a11y/no-redundant-roles -- Safari VoiceOver 보정(위 주석)
    <ul
      className={[
        "flex flex-col",
        divider
          ? "divide-y divide-border-neutral-light [&>li]:py-3 [&>li:first-child]:pt-0 [&>li:last-child]:pb-0"
          : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      role="list"
    >
      {children}
    </ul>
  );
}

const sizes: Record<ListItemSize, { gap: string; image: string; title: string }> = {
  large: { gap: "gap-4", image: "size-10", title: "text-body-large" },
  medium: { gap: "gap-3", image: "size-8", title: "text-body-medium" },
  small: { gap: "gap-3", image: "size-6", title: "text-body-small" },
};

interface ListItemBaseProps {
  /** 제목(굵게). */
  title: React.ReactNode;
  /** 제목 아래 보조 문구. 한 줄을 넘으면 말줄임한다. */
  subtext?: React.ReactNode;
  /** 왼쪽 원형 이미지(img 등). 크기에 맞춰 large 40, medium 32, small 24px로 채워진다. */
  image?: React.ReactNode;
  size?: ListItemSize;
  /** 여백, 정렬 같은 레이아웃용이다. 크기와 색은 props로 바꾼다. */
  className?: string;
}

/**
 * 오른쪽 영역에 따라 세 가지로 쓴다.
 * - 이동(Figma link): `href` 또는 `onClick`을 주면 행 전체가 링크(a)나 버튼이 되고 오른쪽에 화살표가 붙는다.
 * - 컨트롤(Figma switch, check): `trailing`에 Toggle, Checkbox를 넣고 그 input의 id를 `controlId`로 준다.
 *   이미지와 글자 영역이 그 input의 라벨이 되어 눌러도 켜지고 꺼진다. 제목 요소의 id는 `${controlId}-title`이라
 *   컨트롤에 `aria-labelledby`로 이름을 줄 수 있다.
 * - 그 밖(Figma none, button, badge, custom): `trailing`에 Button, Badge 등을 넣는다. 행은 누를 수 없다.
 */
type ListItemNavProps = { trailing?: never; controlId?: never } & (
  | {
      /** 이동할 주소. 신뢰할 수 없는 값(사용자 입력, 외부 데이터)에서 온 주소는 쓰는 쪽에서 검증한다(javascript: 등). React 19는 javascript: 주소를 막지만 React 18은 그대로 렌더한다. */
      href: string;
      onClick?: React.MouseEventHandler<HTMLAnchorElement>;
    }
  | { href?: never; onClick: React.MouseEventHandler<HTMLButtonElement> }
);

type ListItemStaticProps = { href?: never; onClick?: never } & (
  | { trailing?: React.ReactNode; controlId?: never }
  | { trailing: React.ReactNode; controlId: string }
);

export type ListItemProps = ListItemBaseProps & (ListItemNavProps | ListItemStaticProps);

// 행이 링크일 때의 화살표. Figma는 ButtonIcon ghost small(32px) 안의 arrow-right지만, 행 전체가 링크라
// 버튼을 겹치지 않고 같은 크기의 장식으로 그린다. 경로는 chevron-down을 돌려 쓴다.
function ArrowIcon(): React.JSX.Element {
  return (
    <span aria-hidden="true" className="inline-flex size-8 shrink-0 items-center justify-center">
      <Icon className="-rotate-90 text-icon-gray" icon={chevronDown} size={20} />
    </span>
  );
}


/** 목록의 한 줄(Figma list_item). List 안에서 쓴다. */
export function ListItem(props: ListItemProps): React.JSX.Element {
  const { title, subtext, image, size = "large", className } = props;
  const style = sizes[size];
  const titleId = props.controlId ? `${props.controlId}-title` : undefined;

  const body = (
    <>
      {image ? (
        <span className={`${style.image} shrink-0 overflow-hidden rounded-full [&>*]:size-full`}>
          {image}
        </span>
      ) : null}
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className={`font-semibold text-text-basic ${style.title}`} id={titleId}>
          {title}
        </span>
        {subtext ? (
          <span className="truncate text-body-xsmall text-text-subtler">{subtext}</span>
        ) : null}
      </span>
    </>
  );

  const rowClass = `flex w-full min-w-60 items-center text-left ${style.gap}`;
  const navContent = (
    <>
      {body}
      <ArrowIcon />
    </>
  );

  let row: React.ReactNode;
  if (props.href !== undefined) {
    row = (
      <a className={rowClass} href={props.href} onClick={props.onClick}>
        {navContent}
      </a>
    );
  } else if (props.onClick) {
    row = (
      <button className={`${rowClass} cursor-pointer`} onClick={props.onClick} type="button">
        {navContent}
      </button>
    );
  } else {
    row = (
      <div className={rowClass}>
        {props.controlId ? (
          <label
            className={`flex min-w-0 flex-1 cursor-pointer items-center ${style.gap}`}
            htmlFor={props.controlId}
          >
            {body}
          </label>
        ) : (
          body
        )}
        {props.trailing ? <span className="flex shrink-0 items-center">{props.trailing}</span> : null}
      </div>
    );
  }

  return <li className={className}>{row}</li>;
}
