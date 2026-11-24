"use client";

import { forwardRef, useId, useState } from "react";
import { calendar as calendarIcon } from "@acme/icons";
import { BottomSheet } from "./bottom-sheet";
import { Button } from "./button";
import { Calendar } from "./calendar";
import { formatDate, parseDateInput, type DateRange } from "./date-utils";
import { fieldSizes, type FieldSize } from "./field-input";
import { FieldMessage, fieldBox, fieldBoxFocusWithin, fieldControlText, joinIds, pickMessage } from "./field-message";
import { Icon } from "./icon";

export type { DateRange } from "./date-utils";
export type DatePickerSize = FieldSize;

interface DatePickerBaseProps {
  /** 여백, 정렬 같은 레이아웃용이다. 크기와 색은 props로 바꾼다. 클래스 충돌은 정리하지 않아 같은 속성은 덮어쓸 수 없다. */
  className?: string;
  size?: DatePickerSize;
  /** 값이 없을 때 입력 문구. 기간은 시작, 끝 입력에 같이 쓴다. 기본은 입력 형식 "YYYY.MM.DD". */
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
  /** 시트에서 적용을 누르거나, 직접 입력을 마칠 때(필드 밖으로 포커스 이동, Enter) 호출된다. 입력을 지우면 "". */
  onChange?: (value: string) => void;
}

interface DatePickerPeriodProps {
  type: "period";
  value?: DateRange;
  defaultValue?: DateRange;
  /** 시트에서 시작과 끝을 골라 적용하거나, 직접 입력을 마칠 때 호출된다. 두 입력을 모두 지우면 `{}`. */
  onChange?: (value: DateRange) => void;
}

/**
 * 날짜를 직접 입력하거나, 오른쪽 달력 아이콘으로 달력 시트(모바일은 하단에 붙는 filled BottomSheet, md 이상은 가운데 카드)를 여는 날짜 필드.
 * 직접 입력은 "2025.12.10", "2025-12-10", "20251210" 형식을 받고, 필드 밖으로 포커스가 나가거나 Enter를 누르면 반영한다.
 * 없는 날짜, min/max 밖, 기간의 시작이 끝보다 늦거나 한쪽만 입력한 경우는 반영하지 않는다(onChange를 부르지 않는다).
 * 이때 입력한 글자를 그대로 두고 오류 상태와 "올바른 날짜를 입력해 주세요"를 보여 준다. 다시 입력하거나 달력에서 적용하면 오류가 사라진다.
 * `error`를 주면 그 문구가 우선한다. 입력 형식("YYYY.MM.DD")은 스크린리더용 설명으로 입력에 연결된다.
 * 시트에서 고르는 동안은 필드 값이 바뀌지 않고, 적용을 눌러야 들어간다. 취소, 닫기, 딤 클릭은 변경 없이 닫는다.
 * 키보드·스크린리더 사용자의 주 입력 경로는 직접 입력이다. 달력 시트(날짜 칸을 하나씩 Tab으로 이동)는 보조 수단이다.
 *
 * 라벨(`label`)과 함께 쓰거나, 라벨 없이 쓸 수 있다. 라벨이 없으면 `aria-label` 또는 `aria-labelledby`가 필수다.
 */
export type DatePickerProps = DatePickerBaseProps &
  (DatePickerDayProps | DatePickerPeriodProps) &
  ({ label: React.ReactNode } | ({ label?: undefined } & ({ "aria-label": string } | { "aria-labelledby": string })));

// Figma에 날짜 입력 필드가 없어 TextField(크기, 상태, 메시지)와 Calendar 샘플 시트(제목, 취소/적용 버튼)를 조합했다.
// 값은 "2025.12.10", 기간은 입력 두 개로 "2025.12.09 ~ 2025.12.18"처럼 표시한다. 아이콘은 Figma PDS_asset icon/calendar.
const boxBase = "flex items-center gap-2 border px-4";
// Figma 정의가 없어 정한 문구(사용자 확인). 원인(형식, 범위, 기간 순서)과 관계없이 하나를 쓴다.
const invalidMessage = "올바른 날짜를 입력해 주세요";
// 입력 형식 안내. 화면에는 placeholder만 보이고, 글자를 치면 사라지므로 스크린리더용 설명으로 늘 연결한다.
const formatGuide = "입력 형식 YYYY.MM.DD, 예: 2025.12.10";

/** 두 값이 같은지. day는 문자열, period는 시작과 끝을 비교한다. */
function valueKey(value: string | DateRange | undefined): string {
  return typeof value === "object" ? `${value.start ?? ""}~${value.end ?? ""}` : value ?? "";
}

export const DatePicker = forwardRef<HTMLInputElement, DatePickerProps>(
  function DatePicker(props, ref): React.JSX.Element {
    const {
      className,
      size = "large",
      placeholder = "YYYY.MM.DD",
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
    const inputId = id ?? generatedId;
    const labelId = `${inputId}-label`;
    const messageId = `${inputId}-message`;
    const formatId = `${inputId}-format`;
    const locked = Boolean(disabled || readOnly);

    const [inner, setInner] = useState<string | DateRange | undefined>(props.defaultValue);
    const applied = props.value !== undefined ? props.value : inner;
    // 직접 입력 중인 글자(day는 start만 쓴다). null이면 적용된 값을 표시한다.
    // invalid는 이 글자를 반영하지 못했다는 표시다. 글자와 함께 지워지므로(다시 입력, 반영, 시트 적용) 따로 두지 않는다.
    const [typed, setTyped] = useState<{ start: string; end: string; invalid?: boolean } | null>(null);
    const invalid = typed?.invalid === true;
    // 시트에서 고르는 중인 값. 열 때 적용된 값으로 시작한다.
    const [draft, setDraft] = useState<string | DateRange | undefined>(undefined);
    const [open, setOpen] = useState(false);
    // 열 때마다 Calendar를 새로 만들어 선택값이 있는 달부터 보여준다.
    const [openCount, setOpenCount] = useState(0);

    const update = (next: string | DateRange): void => {
      if (props.value === undefined) setInner(next);
      if (props.type === "period") props.onChange?.(next as DateRange);
      else props.onChange?.(next as string);
    };

    const allowed = (value: string): boolean => !(min && value < min) && !(max && value > max);

    /** 입력한 글자를 값으로 반영하고 반영된 값을 돌려준다. 올바르지 않으면 글자를 둔 채 오류로 표시하고 적용된 값을 돌려준다. */
    const commit = (): string | DateRange | undefined => {
      if (typed === null) return applied;
      const start = parseDateInput(typed.start);
      const end = parseDateInput(typed.end);
      const startEmpty = typed.start.trim() === "";
      let next: string | DateRange | undefined;
      if (isPeriod) {
        if (startEmpty && typed.end.trim() === "") next = {};
        else if (start && end && start <= end && allowed(start) && allowed(end)) next = { start, end };
      } else if (startEmpty) next = "";
      else if (start && allowed(start)) next = start;
      if (next === undefined) {
        setTyped({ ...typed, invalid: true });
        return applied;
      }
      setTyped(null);
      if (valueKey(next) !== valueKey(applied)) update(next);
      return next;
    };

    const openSheet = (): void => {
      if (locked) return;
      setDraft(commit());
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
      // 시트에서 고른 값이 반영되므로 잘못 입력한 글자와 오류를 지운다.
      setTyped(null);
      update(draft);
      close();
    };

    // 제어 컴포넌트의 빈 값("")도 미선택으로 본다.
    const appliedRange: DateRange = typeof applied === "string" ? { start: applied || undefined } : applied ?? {};
    const shown = typed ?? {
      start: appliedRange.start ? formatDate(appliedRange.start) : "",
      end: appliedRange.end ? formatDate(appliedRange.end) : "",
    };

    // 쓰는 쪽의 error가 우선하고, 없으면 직접 입력 오류를 보여 준다.
    const inputError = invalid && !error;
    const shownError = error || (inputError ? invalidMessage : undefined);
    const message = pickMessage(hint, shownError, success);
    const ariaLabel = "aria-label" in props ? props["aria-label"] : undefined;
    const ariaLabelledBy = "aria-labelledby" in props ? props["aria-labelledby"] : undefined;
    // 기간 입력은 필드 이름 뒤에 "시작일", "종료일"을 붙여 읽는다.
    const nameRef = label ? labelId : ariaLabelledBy;
    const inputName = (part: "start" | "end"): Pick<React.AriaAttributes, "aria-label" | "aria-labelledby"> => {
      if (!isPeriod) return { "aria-label": ariaLabel, "aria-labelledby": nameRef };
      const partId = `${inputId}-${part}`;
      if (ariaLabel) return { "aria-label": `${ariaLabel} ${part === "start" ? "시작일" : "종료일"}` };
      return { "aria-labelledby": nameRef ? `${nameRef} ${partId}` : partId };
    };

    const inputClass = [
      // 기간은 "시작 ~ 끝"이 붙어 보이도록 입력을 글자 폭만큼만 둔다.
      // field-sizing 미지원 브라우저는 기본 입력 폭에서 min-w-0으로 줄어들어 박스를 넘치지 않는다.
      isPeriod ? "field-sizing-content" : "flex-1",
      "h-full min-w-0 bg-transparent outline-none",
      fieldControlText,
      shownError ? "caret-icon-danger" : "caret-icon-primary",
      style.text,
    ].join(" ");
    let iconCursor = "cursor-pointer";
    if (disabled) iconCursor = "cursor-not-allowed";
    else if (readOnly) iconCursor = "cursor-default";
    const renderInput = (part: "start" | "end"): React.JSX.Element => (
      <input
        aria-describedby={joinIds(message && messageId, formatId)}
        aria-invalid={shownError ? true : undefined}
        autoComplete="off"
        className={inputClass}
        disabled={disabled}
        id={part === "start" ? inputId : `${inputId}-end-input`}
        // 박스 안의 다른 입력(기간의 시작↔끝)으로 옮길 때는 반영하지 않는다(시작만 입력한 상태에서 오류가 뜨지 않게).
        onBlur={(event) => {
          const next = event.relatedTarget;
          if (!(next instanceof HTMLInputElement && next.parentElement === event.currentTarget.parentElement)) {
            commit();
          }
        }}
        onChange={(event) => {
          // invalid는 빼고 옮겨 다시 입력하면 오류가 사라지게 한다.
          setTyped({ start: shown.start, end: shown.end, [part]: event.target.value });
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter") commit();
        }}
        placeholder={placeholder}
        readOnly={readOnly}
        ref={part === "start" ? ref : undefined}
        type="text"
        value={shown[part]}
        {...inputName(part)}
      />
    );

    // 한 번도 열지 않았으면 그리지 않는다(닫힌 시트도 내용을 렌더하므로). 닫힐 때는 전환 동안 남겨 둔다.
    // value는 undefined가 아닌 값("", {})을 넘겨 Calendar가 내부 상태로 바뀌지 않게 한다.
    let calendar: React.ReactNode = null;
    if (openCount > 0) {
      const calendarProps = { min, max, holidays, events };
      calendar =
        props.type === "period" ? (
          <Calendar {...calendarProps} key={openCount} onChange={setDraft} type="period" value={draftRange ?? {}} />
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
          <label className="text-label-small text-text-subtle" htmlFor={inputId} id={labelId}>
            {label}
          </label>
        ) : null}
        <div className={[boxBase, style.box, fieldBox(locked, Boolean(shownError), fieldBoxFocusWithin)].join(" ")}>
          {renderInput("start")}
          {isPeriod ? (
            <>
              <span aria-hidden="true" className={`shrink-0 text-text-subtle ${style.text}`}>
                ~
              </span>
              {/* 기간 입력의 이름 조각(aria-labelledby용). aria-label을 쓰면 문자열로 붙이므로 필요 없다. */}
              {ariaLabel ? null : (
                <>
                  <span className="sr-only" id={`${inputId}-start`}>
                    시작일
                  </span>
                  <span className="sr-only" id={`${inputId}-end`}>
                    종료일
                  </span>
                </>
              )}
              {renderInput("end")}
            </>
          ) : null}
          <button
            aria-expanded={open}
            aria-haspopup="dialog"
            aria-label={isPeriod ? "달력에서 기간 선택" : "달력에서 날짜 선택"}
            className={`ml-auto flex shrink-0 items-center justify-center ${iconCursor}`}
            disabled={locked}
            onClick={openSheet}
            type="button"
          >
            <Icon
              className={`shrink-0 ${style.clearIcon} ${locked ? "text-icon-disabled-on" : "text-icon-gray"}`}
              icon={calendarIcon}
            />
          </button>
        </div>
        {message ? (
          <FieldMessage
            id={messageId}
            // 직접 입력 오류는 포커스가 필드 밖으로 나간 뒤에 생길 수 있어 alert로 알린다.
            // key를 바꿔 새로 그려야 alert가 읽힌다(이미 있던 힌트 요소에 role만 붙이면 읽히지 않을 수 있다).
            key={message.kind}
            kind={message.kind}
            role={inputError ? "alert" : undefined}
            text={message.text}
          />
        ) : null}
        <span className="sr-only" id={formatId}>
          {formatGuide}
        </span>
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
  },
);

DatePicker.displayName = "DatePicker";
