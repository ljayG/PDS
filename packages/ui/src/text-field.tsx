"use client";

import { forwardRef, useId } from "react";
import { certified } from "@acme/icons";
import { defaultEmailDomains, useEmailAutocomplete } from "./email-autocomplete";
import { FieldInput, fieldSizes, type FieldSize } from "./field-input";
import {
  FieldMessage,
  fieldBox,
  fieldBoxFocusWithin,
  pickMessage,
} from "./field-message";
import { Icon } from "./icon";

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
            {secureIcon ? <Icon className={`shrink-0 text-icon-gray ${style.clearIcon}`} icon={certified} /> : null}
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
