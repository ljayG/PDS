"use client";

import { useId, useRef, useState, useSyncExternalStore } from "react";
import { arrowDropDown, arrowLeft, arrowRight } from "@acme/icons";
import {
  monthDays,
  pad,
  parseMonth,
  toDateString,
  type DateRange,
} from "./date-utils";
import { Icon } from "./icon";
import { IconPaths } from "./icon-paths";
import { useSelectPopup, type SelectOption } from "./select-popup";

export type { DateRange } from "./date-utils";

interface CalendarBaseProps {
  /** 여백, 정렬 같은 레이아웃용이다. 바깥 좌우 여백은 감싸는 쪽(BottomSheet 본문 등)이 준다. */
  className?: string;
  /** 고를 수 있는 첫날 "YYYY-MM-DD". 이전 날짜는 비활성이다. */
  min?: string;
  /** 고를 수 있는 마지막 날 "YYYY-MM-DD". */
  max?: string;
  /** 공휴일 "YYYY-MM-DD" 목록. 빨간 글자로 표시한다. */
  holidays?: string[];
  /** 날짜별 이벤트 문구. 숫자에 밑줄을 긋고 아래에 문구를 표시한다. */
  events?: Record<string, string>;
  /** 처음 보여줄 달 "YYYY-MM". 생략하면 선택값의 달, 없으면 오늘이 있는 달. */
  defaultMonth?: string;
}

interface CalendarDayProps {
  /** `day`는 날짜 하나, `period`는 시작~끝 기간을 고른다. */
  type?: "day";
  /** 선택된 날짜 "YYYY-MM-DD"(제어). 생략하면 `defaultValue`로 시작해 내부에서 관리한다. */
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
}

interface CalendarPeriodProps {
  type: "period";
  /** 첫 클릭이 시작, 두 번째 클릭이 끝이다. 끝을 시작보다 앞으로 고르면 새 시작이 된다. */
  value?: DateRange;
  defaultValue?: DateRange;
  onChange?: (value: DateRange) => void;
}

export type CalendarProps = CalendarBaseProps & (CalendarDayProps | CalendarPeriodProps);

// 값은 Figma PDS_v2 Calendar(Type=day) 기준. 헤더 [이전][년▾][월▾][다음], 일요일 시작, 44px 원형 셀.
// 주 수는 그 달에 필요한 만큼(4~6주)이라 달마다 높이가 달라진다. 다음 달 날짜만 있는 줄은 그리지 않는다.
// 선택은 검정 원, 기간 중간은 연보라 원(셀마다 따로, 띠로 잇지 않음), 오늘은 보라 테두리, 주말은 subtler, 공휴일은 빨강.
// Figma 정의가 없어 정한 것:
// - period도 day와 같이 한 달씩 이동한다(Figma period는 여러 달 세로 스크롤).
// - 년·월 버튼은 Select 드롭다운으로 고른다(Figma에 선택 화면이 없어 임시). 연도는 min/max 연도,
//   없으면 오늘 기준 -100년~+10년이고, 보고 있는 연도는 범위 밖이어도 넣는다. 드롭다운은 min/max로 막지 않는다.
// - 오늘이 선택되면 선택 표시가 우선한다. 이전/다음 화살표는 min/max 달을 넘어가면 비활성.
// - 글자색 우선순위: 비활성 > 선택 > 공휴일 > 이벤트 > 오늘 > 주말 > 기본. 기간 중간은 배경만 바뀐다.
// - 셀은 최대 44px이고, 좁은 화면에서는 7등분 폭에 맞춰 줄어든다.
// - 날짜 셀은 각각 Tab으로 이동하고 Enter/Space로 고른다(Figma 가이드). 방향키 그리드(APG)는 넣지 않는다.
//   키보드·스크린리더 사용자가 날짜를 넣어야 하는 화면은 직접 입력이 되는 DatePicker를 쓴다(사용자 결정).
const weekdays = ["일", "월", "화", "수", "목", "금", "토"];

const cellBase =
  "flex aspect-square w-full max-w-11 flex-col items-center justify-center rounded-full text-label-medium";

const navButton =
  "flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full border " +
  "border-border-neutral-light text-icon-gray enabled:hover:bg-action-neutral-hover " +
  "enabled:active:bg-action-neutral-pressed disabled:cursor-not-allowed disabled:text-text-disabled";

const headerButton =
  "flex h-10 cursor-pointer items-center gap-1 rounded-medium px-2 text-heading-xsmall font-semibold " +
  "text-text-basic hover:bg-action-neutral-hover active:bg-action-neutral-pressed";

const monthOptions: SelectOption[] = Array.from({ length: 12 }, (_, i) => ({
  value: String(i + 1),
  label: `${i + 1}월`,
}));

const subscribeNothing = (): (() => void) => () => undefined;
const getToday = (): string => toDateString(new Date());
const getNoToday = (): undefined => undefined;
const placeholderMonth = { year: 2000, month: 1 };

/**
 * 달력(Figma calendar). 날짜 칸은 하나씩 Tab으로 이동한다.
 * 키보드로 날짜를 넣어야 하는 화면은 직접 입력이 되는 DatePicker를 쓴다(달력은 보조 수단).
 */
export function Calendar(props: CalendarProps): React.JSX.Element {
  const { className, min, max, holidays, events, defaultMonth } = props;
  const baseId = useId();
  // 년·월 목록의 위치와 너비 기준(헤더 전체 폭).
  const headerRef = useRef<HTMLDivElement>(null);

  // day 값도 start=end인 기간으로 바꿔 같은 규칙으로 그린다.
  const [inner, setInner] = useState<string | DateRange | undefined>(props.defaultValue);
  const current = props.value !== undefined ? props.value : inner;
  const range: DateRange =
    typeof current === "string" ? { start: current, end: current } : current ?? {};

  // 오늘은 브라우저 시간으로 정한다. 서버 렌더와 하이드레이션 동안에는 비워 두어(getServerSnapshot)
  // 서버(UTC)와 브라우저의 날짜가 달라도 하이드레이션이 어긋나지 않고, 마운트 직후 다시 그린다.
  const today = useSyncExternalStore(subscribeNothing, getToday, getNoToday);
  const [pickedView, setPickedView] = useState(() => {
    const start = defaultMonth ? `${defaultMonth}-01` : range.start;
    return start ? parseMonth(start) : undefined;
  });
  // 값과 defaultMonth가 없으면 오늘이 정해질 때까지 달력을 숨긴다. 그동안 placeholderMonth로 자리만 잡는다.
  const view = pickedView ?? (today ? parseMonth(today) : placeholderMonth);
  const hidden = !pickedView && !today;
  // 사용자가 달을 바꾸면 바뀐 년·월을 스크린리더에 알린다(첫 화면에서는 읽지 않게 바꾼 뒤에만 채운다).
  const [announce, setAnnounce] = useState(false);
  const moveView = (next: { year: number; month: number }): void => {
    setPickedView(next);
    setAnnounce(true);
  };
  const shiftMonth = (offset: number): void => {
    const date = new Date(view.year, view.month - 1 + offset, 1);
    moveView({ year: date.getFullYear(), month: date.getMonth() + 1 });
  };
  const viewKey = `${view.year}-${pad(view.month)}`;

  const select = (value: string): void => {
    if (props.type === "period") {
      const { start, end } = range;
      const next = !start || end || value < start ? { start: value } : { start, end: value };
      if (props.value === undefined) setInner(next);
      props.onChange?.(next);
    } else {
      if (props.value === undefined) setInner(value);
      props.onChange?.(value);
    }
  };

  const todayYear = today ? Number(today.slice(0, 4)) : view.year;
  const firstYear = Math.min(min ? parseMonth(min).year : todayYear - 100, view.year);
  const lastYear = Math.max(max ? parseMonth(max).year : todayYear + 10, view.year);
  const yearOptions: SelectOption[] = Array.from({ length: lastYear - firstYear + 1 }, (_, i) => ({
    value: String(firstYear + i),
    label: `${firstYear + i}년`,
  }));

  const weeks = monthDays(view.year, view.month);

  const renderDay = (date: Date): React.JSX.Element => {
    const value = toDateString(date);
    const day = date.getDate();
    // 앞뒤 달 날짜는 자리만 채운다(선택 불가, 스크린리더 제외).
    if (date.getMonth() !== view.month - 1) {
      return (
        <span aria-hidden="true" className={`${cellBase} text-text-disabled`} key={value}>
          {day}
        </span>
      );
    }
    const disabled = Boolean((min && value < min) || (max && value > max));
    const selected = value === range.start || value === range.end;
    const inRange = Boolean(range.start && range.end && value > range.start && value < range.end);
    const isToday = value === today;
    // includes는 tsup d.ts 빌드의 lib(ES2016 이전)에 없어 some을 쓴다.
    const holiday = holidays?.some((holidayDate) => holidayDate === value) ?? false;
    const event = events?.[value];
    const weekend = date.getDay() === 0 || date.getDay() === 6;

    let text = "text-text-subtle";
    if (holiday) text = "text-text-danger";
    else if (event) text = "text-text-basic";
    else if (isToday) text = "text-text-primary";
    else if (weekend) text = "text-text-subtler";

    let state: string;
    if (disabled) state = "cursor-not-allowed text-text-disabled";
    else if (selected) state = "cursor-pointer bg-action-neutral-active text-text-basic-inverse";
    else if (inRange) state = `cursor-pointer bg-action-primary-selected ${text}`;
    else {
      const todayBorder = isToday ? "border border-border-primary-light" : "";
      state = `cursor-pointer ${text} hover:bg-action-neutral-hover active:bg-action-neutral-pressed ${todayBorder}`;
    }

    // 기간 선택은 시작·끝·사이를 색으로만 구분해서 문구로도 알린다.
    let periodText = "";
    if (props.type === "period") {
      if (value === range.start && value === range.end) periodText = "시작일, 종료일";
      else if (value === range.start) periodText = "시작일";
      else if (value === range.end) periodText = "종료일";
      else if (inRange) periodText = "선택 기간";
    }
    const label = [
      `${date.getFullYear()}년 ${date.getMonth() + 1}월 ${day}일 ${weekdays[date.getDay()]}요일`,
      periodText,
      holiday ? "공휴일" : "",
      event ?? "",
    ]
      .filter(Boolean)
      .join(", ");

    return (
      <button
        aria-current={isToday ? "date" : undefined}
        aria-label={label}
        aria-pressed={selected}
        className={`${cellBase} ${state}`}
        disabled={disabled}
        key={value}
        onClick={() => {
          select(value);
        }}
        type="button"
      >
        <span className={event ? "underline" : undefined}>{day}</span>
        {event ? (
          <span
            className={`max-w-full truncate text-body-xsmall leading-3 ${
              selected || disabled ? "" : "text-text-primary"
            }`}
          >
            {event}
          </span>
        ) : null}
      </button>
    );
  };

  return (
    <div className={["flex flex-col pb-3", hidden ? "invisible" : "", className].filter(Boolean).join(" ")}>
      <span aria-live="polite" className="sr-only">
        {announce ? `${view.year}년 ${view.month}월` : ""}
      </span>
      <div className="relative flex items-center gap-4 py-2" ref={headerRef}>
        <button
          aria-label="이전 달"
          className={navButton}
          disabled={Boolean(min && viewKey <= min.slice(0, 7))}
          onClick={() => {
            shiftMonth(-1);
          }}
          type="button"
        >
          <ArrowIcon direction="left" />
        </button>
        <div className="flex flex-1 items-center justify-center">
          <HeaderSelect
            anchorRef={headerRef}
            id={`${baseId}-year`}
            name="연도"
            onChange={(year) => {
              moveView({ ...view, year });
            }}
            options={yearOptions}
            text={`${view.year}년`}
            value={view.year}
          />
          <HeaderSelect
            anchorRef={headerRef}
            id={`${baseId}-month`}
            name="월"
            onChange={(month) => {
              moveView({ ...view, month });
            }}
            options={monthOptions}
            text={`${view.month}월`}
            value={view.month}
          />
        </div>
        <button
          aria-label="다음 달"
          className={navButton}
          disabled={Boolean(max && viewKey >= max.slice(0, 7))}
          onClick={() => {
            shiftMonth(1);
          }}
          type="button"
        >
          <ArrowIcon direction="right" />
        </button>
      </div>
      <div className="flex flex-col gap-1">
        <div aria-hidden="true" className="grid grid-cols-7 justify-items-center px-2">
          {weekdays.map((weekday) => (
            <span
              className="flex h-6 items-center text-label-small text-text-subtle"
              key={weekday}
            >
              {weekday}
            </span>
          ))}
        </div>
        {weeks.map((week) => (
          <div className="grid grid-cols-7 justify-items-center px-2" key={toDateString(week[0])}>
            {week.map(renderDay)}
          </div>
        ))}
      </div>
    </div>
  );
}

/** 헤더의 년·월 버튼과 드롭다운. 훅을 버튼마다 한 번씩 쓰도록 컴포넌트로 나눴다. */
function HeaderSelect({
  anchorRef,
  id,
  name,
  options,
  value,
  text,
  onChange,
}: {
  /** 목록 위치와 너비 기준인 헤더. wrapper는 display: contents라 크기가 없어 기준이 될 수 없다. */
  anchorRef: React.RefObject<HTMLDivElement>;
  id: string;
  name: string;
  options: SelectOption[];
  value: number;
  text: string;
  onChange: (value: number) => void;
}): React.JSX.Element {
  const popup = useSelectPopup({
    baseId: id,
    options,
    value: String(value),
    defaultValue: undefined,
    onChange: (next) => {
      onChange(Number(next));
    },
    locked: false,
    mobileType: "dropdown",
    size: "medium",
    listName: { "aria-label": name },
    sheetTitle: name,
    anchorRef,
  });
  return (
    // display: contents로 레이아웃에는 끼지 않고, 바깥 클릭 판정(wrapperRef)에만 쓴다.
    // 드롭다운은 relative인 헤더 아래에 헤더 폭으로 열린다.
    <div className="contents" ref={popup.wrapperRef}>
      <button
        aria-controls={popup.controls}
        aria-expanded={popup.expanded}
        aria-label={`${name} ${text}`}
        className={headerButton}
        role="combobox"
        type="button"
        {...popup.triggerProps}
      >
        {text}
        <Icon className="shrink-0 text-icon-gray" icon={arrowDropDown} size={16} />
      </button>
      {popup.dropdown}
    </div>
  );
}

// Figma arrow-left/right(19.2px)를 20px 칸 가운데에 둔다. Icon은 viewBox 여백을 바꿀 수 없어 여기서 직접 그린다.
function ArrowIcon({ direction }: { direction: "left" | "right" }): React.JSX.Element {
  const paths = (direction === "left" ? arrowLeft : arrowRight)[24]?.paths ?? [];
  return (
    <svg aria-hidden="true" className="size-5" fill="none" viewBox="-0.5 -0.5 25 25">
      <IconPaths paths={paths} />
    </svg>
  );
}
