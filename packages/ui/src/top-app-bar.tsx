import { arrowLeft, close } from "@acme/icons";
import type { IconData } from "@acme/icons";
import { ButtonIcon } from "./button-icon";
import { Icon } from "./icon";

/**
 * logo: 로고 + 오른쪽 액션(메인 화면). basic: 뒤로가기 + 왼쪽 제목 + 액션(상세 화면).
 * search: 뒤로가기 + 검색창. big-title: 윗줄(뒤로가기, 액션) + 아랫줄 큰 제목. popup: 가운데 제목 + 닫기.
 */
export type TopAppBarType = "logo" | "basic" | "search" | "big-title" | "popup";

export interface TopAppBarProps {
  type?: TopAppBarType;
  /** 제목(basic, big-title, popup). 한 줄로 두고 넘치면 말줄임한다. */
  title?: React.ReactNode;
  /** 로고(logo). 예: img, svg. */
  logo?: React.ReactNode;
  /** 검색창(search). Figma 모양은 `<SearchBar size="medium" appearance="fill" />`이다. */
  search?: React.ReactNode;
  /** 오른쪽 액션(logo, basic, big-title). ButtonIcon(ghost large)이나 ButtonText를 넣는다. 가이드는 아이콘 최대 2개를 권고하고, 더 많으면 더보기로 묶는다. */
  actions?: React.ReactNode;
  /** 주면 왼쪽에 뒤로가기 버튼이 생긴다(basic, search, big-title). */
  onBack?: () => void;
  /** 뒤로가기 버튼 이름. 기본 "뒤로 가기". */
  backLabel?: string;
  /** 주면 오른쪽에 닫기 버튼이 생긴다(popup). */
  onClose?: () => void;
  /** 닫기 버튼 이름. 기본 "닫기". */
  closeLabel?: string;
  /** 여백, 위치(예: sticky top-0) 같은 레이아웃용이다. */
  className?: string;
}

// 값은 Figma PDS_v2 top_app_bar(1402:69675) 기준. 폭 100%, 배경 surface-elevated-01, 구분선·그림자 없음, 좌우 여백 4.
// 높이 64(big-title은 위아래 8 + 48 + 간격 4 + 48 = 116). 아이콘 버튼은 ButtonIcon ghost large(48, 아이콘 24, icon-gray).
// logo: 로고 영역 폭 160, 좌우 12. basic: 제목 18px SemiBold text-bolder, 오른쪽 8. search: 오른쪽 여백 16, 검색창 최소 폭 240.
// big-title: 윗줄 뒤로가기와 액션 사이 4, 제목 22px SemiBold(navigation/title-medium), 왼쪽 12, 오른쪽 8.
// popup: 제목 18px 가운데, 닫기 1개.
// search 슬롯의 Figma 검색창은 SearchBar medium + appearance="fill"(높이 48, 회색 배경, 테두리 없음)이다.
// Figma 정의가 없어 정한 것:
// - 위치는 고정하지 않는다. 화면 위에 붙이려면 className으로 sticky top-0 등을 준다. status bar는 포함하지 않는다.
// - 제목은 한 줄로 두고 넘치면 말줄임한다.
// - popup 제목은 가운데에 두되 양옆에 닫기 버튼 자리(52)를 비워 버튼과 겹치지 않게 한다(Figma는 absolute 가운데만).
// - basic, big-title에서 뒤로가기가 없으면 제목을 왼쪽 12에서 시작한다(logo의 로고 여백과 같다).
// - 스크롤 시 줄어들거나 사라지는 동작은 가이드에 서술만 있고 시각 정의가 없어 넣지 않았다.
// 좌우 여백은 search만 달라(오른쪽 16) 타입별로 준다.
const base = "flex w-full bg-surface-elevated-01";

const titleSmall =
  "min-w-0 truncate text-heading-xsmall font-semibold text-text-bolder";

function IconButton({
  label,
  icon,
  onClick,
}: {
  label: string;
  icon: IconData;
  onClick: () => void;
}): React.JSX.Element {
  return (
    <ButtonIcon
      aria-label={label}
      className="shrink-0"
      onClick={onClick}
      size="large"
      variant="ghost"
    >
      <Icon className="text-icon-gray" icon={icon} />
    </ButtonIcon>
  );
}

/** 화면 맨 위의 앱 바(Figma top app bar). 제목, 전역 이동(뒤로가기), 핵심 액션을 담는다. */
export function TopAppBar({
  type = "basic",
  title,
  logo,
  search,
  actions,
  onBack,
  backLabel = "뒤로 가기",
  onClose,
  closeLabel = "닫기",
  className,
}: TopAppBarProps): React.JSX.Element {
  const back = onBack ? (
    <IconButton icon={arrowLeft} label={backLabel} onClick={onBack} />
  ) : null;
  const actionGroup = actions ? (
    // 오른쪽 끝에 붙인다. 앞에 뒤로가기나 제목이 없어도 같다.
    <div className="ml-auto flex shrink-0 items-center">{actions}</div>
  ) : null;
  const classes = (layout: string): string =>
    [base, layout, className].filter(Boolean).join(" ");

  if (type === "big-title") {
    return (
      <header className={classes("flex-col gap-1 px-1 py-2")}>
        <div className="flex h-12 items-center gap-1">
          {back}
          {actionGroup}
        </div>
        <div className="flex h-12 items-center pr-2 pl-3">
          {/* 제목이 없으면 빈 제목(h1)을 만들지 않는다. */}
          {title ? (
            <h1 className="min-w-0 truncate text-navigation-title-medium font-semibold text-text-bolder">
              {title}
            </h1>
          ) : null}
        </div>
      </header>
    );
  }

  if (type === "popup") {
    return (
      <header className={classes("relative h-16 items-center justify-end px-1")}>
        {title ? <h1 className={`absolute inset-x-13 text-center ${titleSmall}`}>{title}</h1> : null}
        {onClose ? (
          <IconButton icon={close} label={closeLabel} onClick={onClose} />
        ) : null}
      </header>
    );
  }

  if (type === "search") {
    return (
      <header className={classes("h-16 items-center pr-4 pl-1")}>
        {back}
        <div className="min-w-60 flex-1">{search}</div>
      </header>
    );
  }

  if (type === "logo") {
    return (
      <header className={classes("h-16 items-center px-1")}>
        <div className="flex w-40 shrink-0 items-center px-3">{logo}</div>
        {actionGroup}
      </header>
    );
  }

  return (
    <header className={classes("h-16 items-center px-1")}>
      {back}
      {title ? (
        <h1 className={["flex-1 pr-2", back ? "" : "pl-3", titleSmall].filter(Boolean).join(" ")}>{title}</h1>
      ) : null}
      {actionGroup}
    </header>
  );
}
