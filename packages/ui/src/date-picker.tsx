"use client";

import { forwardRef, useId, useState } from "react";
import { BottomSheet } from "./bottom-sheet";
import { Button } from "./button";
import { Calendar } from "./calendar";
import { formatDate, type DateRange } from "./date-utils";
import { fieldSizes, type FieldSize } from "./field-input";
import {
  FieldMessage,
  fieldBox,
  fieldBoxFocusWithin,
  pickMessage,
} from "./field-message";
import { triggerTextStyle } from "./select-popup";

export type { DateRange } from "./date-utils";
export type DatePickerSize = FieldSize;

interface DatePickerBaseProps {
  /** 여백, 정렬 같은 레이아웃용이다. 크기와 색은 props로 바꾼다. 클래스 충돌은 정리하지 않아 같은 속성은 덮어쓸 수 없다. */
  className?: string;
  size?: DatePickerSize;
  /** 값이 없을 때 필드 문구. */
  placeholder?: string;
  /** 시트 제목. 기본은 day "날짜 선택", period "기간 설정". */
  title?: string;
  /** 입력 안내. 오류나 완료 메시지가 있으면 그것이 대신 표시된다. */
  hint?: string;
  /** 오류 메시지. 있으면 오류 상태(빨간 테두리)가 된다. 힌트보다 우선한다. */
  error?: string;
  /** 완료 메시지. 있으면 완료 상태(초록 메시지)가 된다. */
  success?: string;
  disabled?: boolean;
  readOnly?: boolean;
  id?: string;
  /** 고를 수 있는 첫날 "YYYY-MM-DD". */
  min?: string;
  /** 고를 수 있는 마지막 날 "YYYY-MM-DD". */
  max?: string;
  /** 공휴일 "YYYY-MM-DD" 목록. */
  holidays?: string[];
  /** 날짜별 이벤트 문구. */
  events?: Record<string, string>;
}

interface DatePickerDayProps {
  /** `day`는 날짜 하나, `period`는 시작~끝 기간을 고른다. */
  type?: "day";
  /** 적용된 날짜 "YYYY-MM-DD"(제어). 생략하면 `defaultValue`로 시작해 내부에서 관리한다. */
  value?: string;
  defaultValue?: string;
  /** 시트에서 적용을 누를 때만 호출된다. */
  onChange?: (value: string) => void;
}

interface DatePickerPeriodProps {
  type: "period";
  value?: DateRange;
  defaultValue?: DateRange;
  /** 시작과 끝을 모두 고르고 적용을 누를 때만 호출된다. */
  onChange?: (value: Required<DateRange>) => void;
}

/**
 * 누르면 달력 시트(모바일은 하단에 붙는 filled BottomSheet, md 이상은 가운데 카드)가 열리는 날짜 필드.
 * 시트에서 고르는 동안은 필드 값이 바뀌지 않고, 적용을 눌러야 들어간다. 취소, 닫기, 딤 클릭은 변경 없이 닫는다.
 *
 * 라벨(`label`)과 함께 쓰거나, 라벨 없이 쓸 수 있다. 라벨이 없으면 `aria-label` 또는 `aria-labelledby`가 필수다.
 */
export type DatePickerProps = DatePickerBaseProps &
  (DatePickerDayProps | DatePickerPeriodProps) &
  (
    | { label: React.ReactNode }
    | ({ label?: undefined } & (
        | { "aria-label": string }
        | { "aria-labelledby": string }
      ))
  );

// Figma에 날짜 입력 필드가 없어 TextField(크기, 상태, 메시지)와 Calendar 샘플 시트(제목, 취소/적용 버튼)를 조합했다.
// 값은 "2025.12.10", 기간은 "2025.12.09 ~ 2025.12.18"로 표시한다. 아이콘은 Figma PDS_asset icon/calendar.
const boxBase = "flex items-center border";

export const DatePicker = forwardRef<HTMLButtonElement, DatePickerProps>(function DatePicker(
  props,
  ref,
): React.JSX.Element {
  const {
    className,
    size = "large",
    placeholder = "날짜를 선택해주세요",
    hint,
    error,
    success,
    disabled,
    readOnly,
    id,
    min,
    max,
    holidays,
    events,
    label,
  } = props;
  const isPeriod = props.type === "period";
  const title = props.title ?? (isPeriod ? "기간 설정" : "날짜 선택");
  const style = fieldSizes[size];
  const generatedId = useId();
  const buttonId = id ?? generatedId;
  const labelId = `${buttonId}-label`;
  const messageId = `${buttonId}-message`;
  const locked = Boolean(disabled || readOnly);

  const [inner, setInner] = useState<string | DateRange | undefined>(props.defaultValue);
  const applied = props.value !== undefined ? props.value : inner;
  // 시트에서 고르는 중인 값. 열 때 적용된 값으로 시작한다.
  const [draft, setDraft] = useState<string | DateRange | undefined>(undefined);
  const [open, setOpen] = useState(false);
  // 열 때마다 Calendar를 새로 만들어 선택값이 있는 달부터 보여준다.
  const [openCount, setOpenCount] = useState(0);

  const openSheet = (): void => {
    if (locked) return;
    setDraft(applied);
    setOpenCount((count) => count + 1);
    setOpen(true);
  };
  const close = (): void => {
    setOpen(false);
  };

  const draftRange = typeof draft === "object" ? draft : undefined;
  const canApply = isPeriod ? Boolean(draftRange?.start && draftRange.end) : Boolean(draft);
  const apply = (): void => {
    if (!canApply || draft === undefined) return;
    if (props.value === undefined) setInner(draft);
    if (props.type === "period") props.onChange?.(draft as Required<DateRange>);
    else props.onChange?.(draft as string);
    close();
  };

  let text: string | undefined;
  // 제어 컴포넌트의 빈 값("")도 미선택으로 본다.
  if (typeof applied === "string") text = applied ? formatDate(applied) : undefined;
  else if (applied?.start && applied.end) {
    text = `${formatDate(applied.start)} ~ ${formatDate(applied.end)}`;
  }

  const message = pickMessage(hint, error, success);
  const ariaLabel = "aria-label" in props ? props["aria-label"] : undefined;
  const ariaLabelledBy = "aria-labelledby" in props ? props["aria-labelledby"] : undefined;
  const textStyle = triggerTextStyle(disabled, readOnly, Boolean(text));

  // 한 번도 열지 않았으면 그리지 않는다(닫힌 시트도 내용을 렌더하므로). 닫힐 때는 전환 동안 남겨 둔다.
  // value는 undefined가 아닌 값("", {})을 넘겨 Calendar가 내부 상태로 바뀌지 않게 한다.
  let calendar: React.ReactNode = null;
  if (openCount > 0) {
    const calendarProps = { min, max, holidays, events };
    calendar =
      props.type === "period" ? (
        <Calendar
          {...calendarProps}
          key={openCount}
          onChange={setDraft}
          type="period"
          value={draftRange ?? {}}
        />
      ) : (
        <Calendar
          {...calendarProps}
          key={openCount}
          onChange={setDraft}
          value={typeof draft === "string" ? draft : ""}
        />
      );
  }

  return (
    <div className={["flex flex-col gap-2", className].filter(Boolean).join(" ")}>
      {label ? (
        <label className="text-label-small text-text-subtle" htmlFor={buttonId} id={labelId}>
          {label}
        </label>
      ) : null}
      <div className={[boxBase, style.box, fieldBox(locked, Boolean(error), fieldBoxFocusWithin)].join(" ")}>
        <button
          aria-describedby={message ? messageId : undefined}
          aria-expanded={open}
          aria-haspopup="dialog"
          aria-label={ariaLabel}
          aria-labelledby={label ? `${labelId} ${buttonId}` : ariaLabelledBy}
          className={[
            "flex h-full min-w-0 flex-1 items-center gap-2 px-4 text-left outline-none",
            textStyle.cursor,
            style.text,
          ].join(" ")}
          disabled={disabled}
          id={buttonId}
          onClick={openSheet}
          ref={ref}
          type="button"
        >
          <span className={`min-w-0 flex-1 truncate ${textStyle.text}`}>{text ?? placeholder}</span>
          <CalendarIcon className={`${style.clearIcon} ${locked ? "text-icon-disabled-on" : "text-icon-gray"}`} />
        </button>
      </div>
      {message ? (
        <FieldMessage id={messageId} kind={message.kind} text={message.text} />
      ) : null}
      <BottomSheet
        footer={
          <>
            <Button onClick={close} size="large" variant="tertiary">
              취소
            </Button>
            <Button disabled={!canApply} onClick={apply} size="large" variant="primary">
              적용
            </Button>
          </>
        }
        onClose={close}
        open={open}
        title={title}
        // Figma Calendar 샘플처럼 모바일에서 하단에 붙는다.
        type="filled"
      >
        {calendar}
      </BottomSheet>
    </div>
  );
});

DatePicker.displayName = "DatePicker";

// Figma PDS_asset icon/calendar(24px, 선 1.6). 테두리는 같은 모양의 stroke 사각형으로 옮겼다.
function CalendarIcon({ className }: { className: string }): React.JSX.Element {
  return (
    <svg aria-hidden="true" className={`shrink-0 ${className}`} fill="none" viewBox="0 0 24 24">
      <rect height="14.4" rx="1" stroke="currentColor" strokeWidth="1.6" width="16.4" x="3.8" y="5.8" />
      <rect fill="currentColor" height="4.6" rx="0.8" width="1.6" x="7" y="2" />
      <rect fill="currentColor" height="4.6" rx="0.8" width="1.6" x="15.4" y="2" />
      <rect fill="currentColor" height="1.6" rx="0.8" width="17.6" x="3.2" y="9.2" />
      <circle cx="7.6" cy="15" fill="currentColor" r="1" />
      <circle cx="12" cy="15" fill="currentColor" r="1" />
      <circle cx="16.4" cy="15" fill="currentColor" r="1" />
    </svg>
  );
}
