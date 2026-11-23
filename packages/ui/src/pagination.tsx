"use client";

// 훅은 없지만 훅을 쓰는 Select 진입점을 import한다. 지시어가 없으면 dist 청크 그래프에 지시어가 남지 않아 서버 컴포넌트에서 실패한다.
import { arrowLeft, arrowRight, ellipsisHorizontal } from "@acme/icons";
import { ButtonIcon } from "./button-icon";
import { ButtonText } from "./button-text";
import { Icon } from "./icon";
import { Select } from "./select";

/**
 * - `number`: 이전·다음 화살표 사이에 페이지 번호와 … 마지막 페이지(Figma only-number).
 * - `number-simple`: 이전·다음 화살표 사이에 연속 번호 5개만(예: 1 2 3 4 5). 마지막 페이지와 …은 없다. Figma 밖의 추가 유형.
 * - `number-button`: 위에 "이전"·"다음" 텍스트 버튼, 아래에 페이지 번호(Figma number+button).
 * - `select`: 드롭다운으로 페이지를 고른다. 페이지가 아주 많을 때(Figma select).
 *
 * Figma의 load more(더보기)는 Button(tertiary, small)으로 만든다(스토리 예시 참고).
 */
export type PaginationType = "number" | "number-simple" | "number-button" | "select";

export interface PaginationProps {
  type?: PaginationType;
  /** 현재 페이지(1부터). */
  page: number;
  /** 전체 페이지 수. */
  totalPages: number;
  /** 다른 페이지를 고르면 그 페이지 번호(1부터)를 받는다. 현재 페이지를 다시 누르면 호출하지 않는다. */
  onPageChange: (page: number) => void;
  /** 내비게이션 영역의 이름. */
  "aria-label"?: string;
  /** 여백, 정렬 같은 레이아웃용이다. */
  className?: string;
}

// 값은 Figma PDS_v2 Pagination(11359:88207) 기준. 번호 아이템은 pagination__atomic(40x40, radius 10).
// Figma 정의가 없어 정한 것:
// - 말줄임: 연속 번호 묶음 + … + 마지막 페이지. 묶음은 현재 페이지를 가운데에 두고 밀려 간다(number는 3개,
//   number-button은 5개라 한 줄이 350 폭 안에 든다). 예: number 4페이지 3 4 5 … 99, number-button 50페이지
//   48 49 50 51 52 … 99. 끝에 가까우면 …없이 마지막 페이지까지 이어 보인다(95 96 97 98 99). …은 누를 수 없다.
// - number-simple: 현재 페이지를 가운데에 둔 연속 번호 5개. 처음·끝에서는 그쪽 끝에 붙는다(< 5 6 7 8 9 >).
// - 첫 페이지의 이전, 마지막 페이지의 다음은 disabled(가이드 문구). Figma에 그 모양이 없어 회색으로 둔다.
// - 포커스는 브라우저 기본 링.
const itemBase =
  "inline-flex size-10 shrink-0 items-center justify-center rounded-medium text-body-medium";

const itemButton =
  `${itemBase} cursor-pointer text-text-subtle hover:bg-action-neutral-hover active:bg-action-neutral-pressed`;

const itemCurrent = `${itemBase} bg-action-neutral-active font-semibold text-text-basic-inverse`;

// number, number-simple의 양 끝 화살표는 Figma button__icon(ghost, small). ButtonIcon에는 disabled 색이 없어 아이콘 색으로 정한다.
const arrowColor = (disabled: boolean): string =>
  disabled ? "text-icon-disabled-on" : "text-icon-gray";

type PageItem = number | "ellipsis";

const range = (from: number, to: number): number[] =>
  Array.from({ length: to - from + 1 }, (_, i) => from + i);

/** 현재 페이지를 가운데에 둔 연속 번호 run개. 처음·끝에서는 그쪽 끝에 붙는다. */
function pageWindow(page: number, totalPages: number, run: number): number[] {
  const start = Math.min(Math.max(1, page - Math.floor(run / 2)), Math.max(1, totalPages - run + 1));
  return range(start, Math.min(totalPages, start + run - 1));
}

/** 보일 페이지 번호와 말줄임. run은 연속 번호 묶음의 개수(3 또는 5). */
function pageItems(page: number, totalPages: number, run: number): PageItem[] {
  const start = Math.max(1, page - Math.floor(run / 2));
  // 묶음과 마지막 페이지 사이에 숨길 번호가 1개 이하면(페이지가 적을 때 포함) …없이 끝의 run + 2개를 잇는다.
  if (start + run + 1 >= totalPages) return pageWindow(totalPages, totalPages, run + 2);
  return [...range(start, start + run - 1), "ellipsis", totalPages];
}

function PageNumbers({
  items,
  page,
  onPageChange,
}: {
  items: PageItem[];
  page: number;
  onPageChange: (page: number) => void;
}): React.JSX.Element {
  return (
    <>
      {items.map((item) =>
        typeof item === "number" ? (
          <button
            aria-current={item === page ? "page" : undefined}
            aria-label={`페이지 ${item}`}
            className={item === page ? itemCurrent : itemButton}
            key={item}
            onClick={() => {
              onPageChange(item);
            }}
            type="button"
          >
            {item}
          </button>
        ) : (
          <span aria-hidden="true" className={itemBase} key={item}>
            <Icon className="text-icon-gray" icon={ellipsisHorizontal} size={24} />
          </span>
        ),
      )}
    </>
  );
}

/** 여러 페이지로 나뉜 목록을 오가는 내비게이션. 현재 페이지는 aria-current="page"로 알린다. */
export function Pagination({
  type = "number",
  page,
  totalPages,
  onPageChange,
  "aria-label": ariaLabel = "페이지",
  className,
}: PaginationProps): React.JSX.Element {
  const isFirst = page <= 1;
  const isLast = page >= totalPages;
  const go = (next: number): void => {
    if (next >= 1 && next <= totalPages && next !== page) onPageChange(next);
  };

  if (type === "select") {
    const options = Array.from({ length: totalPages }, (_, i) => ({
      value: String(i + 1),
      label: String(i + 1),
    }));
    return (
      <nav aria-label={ariaLabel} className={["flex items-center", className].filter(Boolean).join(" ")}>
        <Select
          aria-label="페이지 선택"
          listClassName="min-w-28"
          onChange={(value) => {
            go(Number(value));
          }}
          options={options}
          size="small"
          value={String(page)}
        />
        <span className="flex h-10 items-center px-3 text-body-small text-text-subtle">of {totalPages}</span>
      </nav>
    );
  }

  if (type === "number-button") {
    return (
      <nav
        aria-label={ariaLabel}
        className={["flex flex-col items-center gap-4", className].filter(Boolean).join(" ")}
      >
        <div className="flex items-center gap-10">
          <ButtonText
            disabled={isFirst}
            leftIcon={<Icon icon={arrowLeft} />}
            onClick={() => {
              go(page - 1);
            }}
            size="medium"
            variant="secondary"
          >
            이전
          </ButtonText>
          <ButtonText
            disabled={isLast}
            onClick={() => {
              go(page + 1);
            }}
            rightIcon={<Icon icon={arrowRight} />}
            size="medium"
            variant="secondary"
          >
            다음
          </ButtonText>
        </div>
        <div className="flex items-center gap-2">
          <PageNumbers items={pageItems(page, totalPages, 5)} onPageChange={go} page={page} />
        </div>
      </nav>
    );
  }

  return (
    <nav aria-label={ariaLabel} className={["flex items-center gap-2", className].filter(Boolean).join(" ")}>
      <ButtonIcon
        aria-label="이전 페이지"
        disabled={isFirst}
        onClick={() => {
          go(page - 1);
        }}
        size="small"
      >
        <Icon className={arrowColor(isFirst)} icon={arrowLeft} />
      </ButtonIcon>
      <PageNumbers
        items={type === "number-simple" ? pageWindow(page, totalPages, 5) : pageItems(page, totalPages, 3)}
        onPageChange={go}
        page={page}
      />
      <ButtonIcon
        aria-label="다음 페이지"
        disabled={isLast}
        onClick={() => {
          go(page + 1);
        }}
        size="small"
      >
        <Icon className={arrowColor(isLast)} icon={arrowRight} />
      </ButtonIcon>
    </nav>
  );
}
