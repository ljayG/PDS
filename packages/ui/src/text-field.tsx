"use client";

import { forwardRef, useId } from "react";
import { defaultEmailDomains, useEmailAutocomplete } from "./email-autocomplete";
import { FieldInput, fieldSizes, type FieldSize } from "./field-input";
import {
  FieldMessage,
  fieldBox,
  fieldBoxFocusWithin,
  pickMessage,
} from "./field-message";

export type TextFieldSize = FieldSize;
export type TextFieldAlign = "left" | "right";
/** `stacked`는 라벨이 박스 위, `row`는 박스 안 왼쪽, `full`은 박스 안에서 값 위(두 줄). */
export type TextFieldLayout = "stacked" | "row" | "full";
export type TextFieldAppearance = "line" | "fill";

interface TextFieldBaseProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size"> {
  /** 여백, 정렬 같은 레이아웃용이다. 크기와 색은 props로 바꾼다. 클래스 충돌은 정리하지 않아 같은 속성은 덮어쓸 수 없다. */
  className?: string;
  /** `full` 레이아웃은 크기가 하나(높이 80)라 무시한다. */
  size?: TextFieldSize;
  /** 라벨 위치. 기본은 `stacked`(Figma text_field). `row`는 Text_field__row, `full`은 Text_field__full. */
  layout?: TextFieldLayout;
  /** `full` 레이아웃의 박스 모양. `fill`은 평소 회색 배경에 테두리가 없고, 포커스·오류일 때는 `line`과 같다. */
  appearance?: TextFieldAppearance;
  /** `right`는 숫자, 금액처럼 오른쪽 정렬이 자연스러운 입력에 쓴다. */
  align?: TextFieldAlign;
  /** 입력값 뒤에 붙는 단위(예: 원). */
  unit?: string;
  /** 오른쪽 끝의 자물쇠 아이콘(Figma icon/certified). 보안 정보임을 보여주는 장식이고 동작은 없다. */
  secureIcon?: boolean;
  /** 박스 오른쪽 끝에 넣을 요소(예: full 레이아웃의 `Button size="small"`, 비밀번호 보기 버튼). */
  action?: React.ReactNode;
  /**
   * 이메일 도메인 자동완성. `@`를 입력하면 아래에 도메인을 최대 5개 보여주고, `@` 뒤 글자로 시작하는 도메인만 남긴다.
   * `true`면 한국에서 많이 쓰는 도메인 목록, 배열이면 그 목록(앞에 있을수록 먼저)을 쓴다.
   * 목록에 없는 도메인은 목록이 닫히고 입력한 그대로 쓴다.
   */
  emailDomains?: boolean | string[];
  /** 입력 안내. 오류나 완료 메시지가 있으면 그것이 대신 표시된다. */
  hint?: string;
  /** 오류 메시지. 있으면 오류 상태(빨간 테두리)가 된다. 힌트보다 우선한다. */
  error?: string;
  /** 완료 메시지. 있으면 완료 상태(초록 메시지)가 된다. */
  success?: string;
}

/**
 * 라벨(`label`)과 함께 쓰거나, 라벨 없이 쓸 수 있다.
 * 라벨이 없으면 스크린리더가 읽을 이름이 필요하므로 `aria-label` 또는 `aria-labelledby`가 필수다.
 */
export type TextFieldProps = TextFieldBaseProps &
  (
    | { label: React.ReactNode }
    | ({ label?: undefined } & (
        | { "aria-label": string }
        | { "aria-labelledby": string }
      ))
  );

// Tailwind는 완성된 클래스 문자열만 감지하므로 조립하지 않고 그대로 적는다.
const boxBase = "group/box flex items-center gap-2 border px-4";

// Text_field__full Type=fill. 평소(default, completed)는 회색 배경에 테두리가 없고, 포커스·오류는 line과 같다.
// 테두리는 투명 1px로 남겨 상태가 바뀌어도 입력 위치가 움직이지 않게 한다.
const fillNormal =
  "border-transparent bg-input-surface-gray " +
  "focus-within:border-input-border-active focus-within:bg-input-surface " +
  "focus-within:shadow-[inset_0_0_0_1px_var(--color-input-border-active)]";
const fillLocked = "border-transparent bg-input-surface-disabled";

// 값은 Figma PDS_v2 Text field(11359:89991) 기준.
// - row: 박스 안 왼쪽 라벨 열(최소 64px, 크기와 관계없이 15px subtle), 값, 지우기, 단위, 자물쇠 순.
// - full: 높이 80, 박스 안 위 라벨 15px, 아래 값 18px. 라벨은 비었을 때 basic, 값이 있거나 포커스면 subtler, 잠금이면 subtle.
// Figma 정의가 없거나 어긋나 정한 것:
// - 오류 상태 값 글자 색은 Figma가 템플릿마다 달라(subtle/basic) 기존 TextField처럼 basic으로 통일했다.
// - full의 메시지는 Figma에서 focused·error에만 보이지만, 다른 레이아웃처럼 넘긴 메시지를 항상 보여준다.
// - full의 지우기 아이콘은 Figma 24px이지만 large 입력과 같은 20px을 쓴다.
// - 라벨 열이 64px보다 긴 라벨은 줄바꿈 없이 늘어난다(Figma에 규칙 없음).
export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(
  function TextField(
    {
      className,
      size = "large",
      layout = "stacked",
      appearance = "line",
      align = "left",
      label,
      unit,
      secureIcon,
      action,
      emailDomains,
      hint,
      error,
      success,
      id,
      onChange,
      onKeyDown,
      onFocus,
      onBlur,
      ...other
    },
    ref,
  ): React.JSX.Element {
    const isFull = layout === "full";
    const fieldSize = isFull ? "large" : size;
    const style = fieldSizes[fieldSize];
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const messageId = `${inputId}-message`;
    const locked = Boolean(other.disabled || other.readOnly);
    const autocomplete = useEmailAutocomplete({
      domains: emailDomains === true ? defaultEmailDomains : emailDomains || undefined,
      inputId,
      locked,
      size: fieldSize,
      value: other.value,
      defaultValue: other.defaultValue,
      ref,
      onChange,
      onKeyDown,
      onFocus,
      onBlur,
    });

    const message = pickMessage(hint, error, success);
    const fill = isFull && appearance === "fill";
    const boxState =
      fill && locked ? fillLocked : fieldBox(locked, Boolean(error), fill ? fillNormal : fieldBoxFocusWithin);
    const boxSize = isFull ? "h-20 rounded-xlarge" : style.box;

    const labelElement = (extra: string): React.ReactNode =>
      label ? (
        <label className={`text-label-small ${extra}`} htmlFor={inputId}>
          {label}
        </label>
      ) : null;

    let fullLabel: ((hasValue: boolean) => React.ReactNode) | undefined;
    if (isFull && label) {
      fullLabel = (hasValue) => {
        let color = "text-text-subtle";
        if (!locked) {
          color = hasValue
            ? "text-text-subtler"
            : "text-text-basic group-focus-within/box:text-text-subtler";
        }
        return labelElement(color);
      };
    }

    return (
      <div className={["flex flex-col gap-2", className].filter(Boolean).join(" ")}>
        {layout === "stacked" ? labelElement("text-text-subtle") : null}
        {/* 자동완성 목록이 박스 아래(또는 위)에 붙도록 감싼다. */}
        <div className="relative">
          <div
            className={[
              boxBase,
              boxSize,
              boxState,
              // 열린 목록이 박스와 2px 겹칠 때 박스 테두리가 위에 보이게 한다.
              autocomplete.open ? "relative z-20" : "",
            ].join(" ")}
          >
            {layout === "row" ? labelElement("min-w-16 shrink-0 text-text-subtle") : null}
            <FieldInput
              align={align}
              aria-describedby={message ? messageId : undefined}
              // 자동완성과 브라우저 자동 채우기 목록이 겹치지 않게 끈다. 넘기면 그 값을 쓴다.
              autoComplete={emailDomains ? "off" : undefined}
              header={fullLabel}
              id={inputId}
              invalid={Boolean(error)}
              size={fieldSize}
              {...other}
              {...autocomplete.inputProps}
            />
            {unit ? (
              <span
                className={[
                  "shrink-0 whitespace-nowrap text-text-subtle",
                  style.text,
                ].join(" ")}
              >
                {unit}
              </span>
            ) : null}
            {secureIcon ? <SecureIcon size={fieldSize} /> : null}
            {action}
          </div>
          {autocomplete.list}
        </div>
        {message ? (
          <FieldMessage id={messageId} kind={message.kind} text={message.text} />
        ) : null}
      </div>
    );
  },
);

TextField.displayName = "TextField";

// Figma icon/certified(닫힌 자물쇠). 크기별 원본(20/18/16)을 그대로 쓴다. 둘째 path는 evenodd.
const securePaths: Record<FieldSize, { className: string; viewBox: string; dot: string; body: string }> = {
  large: {
    className: "size-5",
    viewBox: "0 0 20 20",
    dot: "M11.4993 11.5C11.4993 12.0884 11.1605 12.5977 10.6673 12.8434V14.3335C10.6673 14.7017 10.3688 15.0002 10.0007 15.0002C9.63246 15.0002 9.33398 14.7017 9.33398 14.3335V12.8447C8.83937 12.5995 8.49935 12.0895 8.49935 11.5C8.49935 10.6716 9.17092 10 9.99935 10C10.8278 10 11.4993 10.6716 11.4993 11.5Z",
    body: "M14.8202 6.66667C14.7821 5.76007 14.637 4.68341 14.1238 3.75957C13.7918 3.16193 13.3061 2.62764 12.6103 2.24807C11.9187 1.87087 11.0569 1.66667 9.99935 1.66667C8.94179 1.66667 8.07998 1.87087 7.38844 2.24807C6.69257 2.62764 6.20693 3.16193 5.87491 3.75957C5.36167 4.68341 5.21657 5.76007 5.17855 6.66667H4C3.17157 6.66667 2.5 7.33824 2.5 8.16667V16C2.5 16.8284 3.17157 17.5 4 17.5H15.9993C16.8278 17.5 17.4993 16.8284 17.4993 16V8.16667C17.4993 7.33824 16.8278 6.66667 15.9993 6.66667H14.8202ZM6.51372 6.66667C6.55168 5.86896 6.67793 5.05963 7.04045 4.40709C7.26398 4.00473 7.57695 3.66403 8.02691 3.4186C8.48122 3.1708 9.11246 3 9.99935 3C10.8862 3 11.5175 3.1708 11.9718 3.4186C12.4217 3.66403 12.7347 4.00473 12.9582 4.40709C13.3208 5.05963 13.447 5.86896 13.485 6.66667H6.51372ZM5.83342 8C5.83366 8 5.83317 8 5.83342 8C5.83317 8 5.83219 8 5.83195 8H4C3.90795 8 3.83333 8.07462 3.83333 8.16667V16C3.83333 16.092 3.90795 16.1667 4 16.1667H15.9993C16.0914 16.1667 16.166 16.092 16.166 16V8.16667C16.166 8.07462 16.0914 8 15.9993 8H14.1668C14.167 8 14.1665 8 14.1668 8C14.1665 8 14.1655 8 14.1653 8H5.83342Z",
  },
  medium: {
    className: "size-4.5",
    viewBox: "0 0 18 18",
    dot: "M10.3494 10.35C10.3494 10.8796 10.0445 11.338 9.60059 11.5591V12.9001C9.60059 13.2315 9.33196 13.5001 9.00058 13.5001C8.66921 13.5001 8.40058 13.2315 8.40058 12.9001V11.5603C7.95543 11.3396 7.64941 10.8805 7.64941 10.35C7.64941 9.60441 8.25383 9 8.99941 9C9.745 9 10.3494 9.60441 10.3494 10.35Z",
    body: "M13.3381 6C13.3039 5.18406 13.1733 4.21507 12.7114 3.38361C12.4126 2.84574 11.9755 2.36487 11.3492 2.02326C10.7268 1.68378 9.95121 1.5 8.99941 1.5C8.04761 1.5 7.27198 1.68378 6.6496 2.02326C6.02332 2.36487 5.58624 2.84574 5.28742 3.38361C4.8255 4.21507 4.69491 5.18406 4.66069 6H3.6C2.85442 6 2.25 6.60442 2.25 7.35V14.4C2.25 15.1456 2.85442 15.75 3.6 15.75H14.3994C15.145 15.75 15.7494 15.1456 15.7494 14.4V7.35C15.7494 6.60441 15.145 6 14.3994 6H13.3381ZM5.86235 6C5.89651 5.28207 6.01014 4.55366 6.33641 3.96639C6.53759 3.60426 6.81926 3.29763 7.22422 3.07674C7.6331 2.85372 8.20121 2.7 8.99941 2.7C9.79762 2.7 10.3657 2.85372 10.7746 3.07674C11.1796 3.29763 11.4612 3.60426 11.6624 3.96639C11.9887 4.55366 12.1023 5.28207 12.1365 6H5.86235ZM5.25008 7.2C5.2503 7.2 5.24986 7.2 5.25008 7.2C5.24985 7.2 5.24897 7.2 5.24875 7.2H3.6C3.51716 7.2 3.45 7.26716 3.45 7.35V14.4C3.45 14.4828 3.51716 14.55 3.6 14.55H14.3994C14.4823 14.55 14.5494 14.4828 14.5494 14.4V7.35C14.5494 7.26716 14.4823 7.2 14.3994 7.2H12.7501C12.7503 7.2 12.7499 7.2 12.7501 7.2C12.7499 7.2 12.749 7.2 12.7488 7.2H5.25008Z",
  },
  small: {
    className: "size-4",
    viewBox: "0 0 16 16",
    dot: "M9.19948 9.2C9.19948 9.67075 8.92841 10.0782 8.53385 10.2747V11.4668C8.53385 11.7613 8.29507 12.0001 8.00052 12.0001C7.70597 12.0001 7.46719 11.7613 7.46719 11.4668V10.2758C7.0715 10.0796 6.79948 9.67158 6.79948 9.2C6.79948 8.53726 7.33674 8 7.99948 8C8.66222 8 9.19948 8.53726 9.19948 9.2Z",
    body: "M11.8561 5.33333C11.8257 4.60805 11.7096 3.74673 11.299 3.00766C11.0334 2.52955 10.6449 2.10211 10.0882 1.79846C9.53498 1.4967 8.84552 1.33333 7.99948 1.33333C7.15343 1.33333 6.46398 1.4967 5.91076 1.79846C5.35406 2.10211 4.96554 2.52955 4.69993 3.00766C4.28933 3.74673 4.17325 4.60805 4.14284 5.33333H3.2C2.53726 5.33333 2 5.87059 2 6.53333V12.8C2 13.4627 2.53726 14 3.2 14H12.7995C13.4622 14 13.9995 13.4627 13.9995 12.8V6.53333C13.9995 5.87059 13.4622 5.33333 12.7995 5.33333H11.8561ZM5.21098 5.33333C5.24135 4.69517 5.34235 4.0477 5.63236 3.52568C5.81119 3.20379 6.06156 2.93123 6.42153 2.73488C6.78497 2.53664 7.28997 2.4 7.99948 2.4C8.70899 2.4 9.21398 2.53664 9.57743 2.73488C9.9374 2.93123 10.1878 3.20379 10.3666 3.52568C10.6566 4.0477 10.7576 4.69517 10.788 5.33333H5.21098ZM4.66673 6.4C4.66693 6.4 4.66654 6.4 4.66673 6.4C4.66654 6.4 4.66575 6.4 4.66556 6.4H3.2C3.12636 6.4 3.06667 6.4597 3.06667 6.53333V12.8C3.06667 12.8736 3.12636 12.9333 3.2 12.9333H12.7995C12.8731 12.9333 12.9328 12.8736 12.9328 12.8V6.53333C12.9328 6.4597 12.8731 6.4 12.7995 6.4H11.3334C11.3336 6.4 11.3332 6.4 11.3334 6.4C11.3332 6.4 11.3324 6.4 11.3322 6.4H4.66673Z",
  },
};

function SecureIcon({ size }: { size: FieldSize }): React.JSX.Element {
  const { className, viewBox, dot, body } = securePaths[size];
  return (
    <svg aria-hidden="true" className={`shrink-0 text-icon-gray ${className}`} fill="none" viewBox={viewBox}>
      <path d={dot} fill="currentColor" />
      <path clipRule="evenodd" d={body} fill="currentColor" fillRule="evenodd" />
    </svg>
  );
}
