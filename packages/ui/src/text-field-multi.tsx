"use client";

import { forwardRef, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { assignRef, ClearButton, fieldSizes, type FieldSize } from "./field-input";
import {
  FieldMessage,
  fieldBox,
  fieldBoxFocusWithin,
  fieldControlText,
  pickMessage,
} from "./field-message";

export type TextFieldMultiSize = FieldSize;

interface TextFieldMultiBaseProps {
  /** 여백, 정렬 같은 레이아웃용이다. 크기와 색은 props로 바꾼다. */
  className?: string;
  size?: TextFieldMultiSize;
  /** 칸마다 자릿수. 카드번호는 `[4, 4, 4, 4]`, 유효기간은 `[2, 2]`. */
  segments: number[];
  /** 칸 사이 글자. 기본 "-". 유효기간은 "/". */
  separator?: string;
  /** 칸별 값(제어). 생략하면 `defaultValue`로 시작해 내부에서 관리한다. */
  value?: string[];
  defaultValue?: string[];
  /** 칸 값이 바뀔 때마다 칸별 값 배열로 호출된다. */
  onChange?: (value: string[]) => void;
  /** 가릴 칸의 순서(0부터). 그 칸은 비밀번호 입력처럼 점으로 보인다. */
  maskedSegments?: number[];
  /** 칸별 안내 문구. 생략하면 자릿수만큼 "0"(예: "0000"). */
  placeholder?: string[];
  /** 입력 안내. 오류나 완료 메시지가 있으면 그것이 대신 표시된다. */
  hint?: string;
  /** 오류 메시지. 있으면 오류 상태(빨간 테두리)가 된다. 힌트보다 우선한다. */
  error?: string;
  /** 완료 메시지. 있으면 완료 상태(초록 메시지)가 된다. */
  success?: string;
  disabled?: boolean;
  readOnly?: boolean;
  /** 첫 칸 input의 id. 라벨이 이 칸을 가리킨다. */
  id?: string;
}

/**
 * 카드번호처럼 자릿수가 정해진 숫자를 칸으로 나눠 받는 필드(Figma Text_field__multi).
 * 숫자만 받고(모바일 숫자 키패드), 칸이 차면 다음 칸으로 넘어간다. 빈 칸에서 Backspace, 칸 끝에서 화살표로 앞뒤 칸을 오간다.
 * 붙여넣기나 꽉 찬 칸에 이어 쓰면 넘친 숫자가 다음 칸으로 밀려 들어간다(전체를 이어진 숫자 하나로 다룬다).
 *
 * 라벨(`label`)과 함께 쓰거나, 라벨 없이 쓸 수 있다. 라벨이 없으면 `aria-label` 또는 `aria-labelledby`가 필수다.
 */
export type TextFieldMultiProps = TextFieldMultiBaseProps &
  (
    | { label: React.ReactNode }
    | ({ label?: undefined } & ({ "aria-label": string } | { "aria-labelledby": string }))
  );

// 값은 Figma PDS_v2 Text_field__multi(11071:31173) 기준. 칸은 글자 폭(hug)이고 칸과 구분자 사이는 8px.
// Figma 정의가 없어 정한 것:
// - 가린 칸은 Figma hidden_dot(12px 점) 대신 브라우저의 비밀번호 점을 쓴다.
// - 구분자 글자 크기는 Figma에서 일부 상태만 15px로 달라 값과 같은 크기로 통일했다.
// - 칸 폭은 field-sizing으로 글자에 맞추고, 미지원 브라우저는 input size(자릿수)로 맞춘다.
const boxBase = "group/box flex items-center gap-2 border px-4";

export const TextFieldMulti = forwardRef<HTMLInputElement, TextFieldMultiProps>(
  function TextFieldMulti(props, ref): React.JSX.Element {
    const {
      className,
      size = "large",
      segments,
      separator = "-",
      maskedSegments,
      placeholder,
      hint,
      error,
      success,
      disabled,
      readOnly,
      id,
      label,
    } = props;
    const style = fieldSizes[size];
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const labelId = `${inputId}-label`;
    const messageId = `${inputId}-message`;
    const locked = Boolean(disabled || readOnly);
    const inputs = useRef<(HTMLInputElement | null)[]>([]);
    // 칸별 ref 콜백은 칸 수나 소비자 ref가 바뀔 때만 새로 만든다(렌더마다 ref가 null→node로 다시 붙지 않게).
    // 소비자 ref는 첫 칸을 가리킨다.
    const segmentCount = segments.length;
    const setInputs = useMemo(
      () =>
        Array.from({ length: segmentCount }, (_, index) => (node: HTMLInputElement | null) => {
          inputs.current[index] = node;
          if (index === 0) assignRef(ref, node);
        }),
      [segmentCount, ref],
    );

    const empty = segments.map(() => "");
    const [inner, setInner] = useState<string[]>(props.defaultValue ?? empty);
    const values = props.value ?? inner;

    const update = (next: string[]): void => {
      if (props.value === undefined) setInner(next);
      props.onChange?.(next);
    };

    const focusAt = (index: number, caret: number): void => {
      const input = inputs.current[index];
      if (!input) return;
      input.focus();
      input.setSelectionRange(caret, caret);
    };

    // 다음 칸으로 넘어갈 때의 커서. 값이 화면에 반영된 뒤 놓는다. 먼저 놓으면 React가 그 칸 값을 바꾸며 커서가 끝으로 간다.
    const pendingCaret = useRef<{ index: number; caret: number } | null>(null);
    useLayoutEffect(() => {
      const pending = pendingCaret.current;
      if (!pending) return;
      pendingCaret.current = null;
      // 포커스는 change에서 이미 옮겼다. 그 사이 포커스가 다른 곳으로 갔으면(다시 그리기가 늦어진 경우) 빼앗지 않는다.
      const input = inputs.current[pending.index];
      if (input && document.activeElement === input) input.setSelectionRange(pending.caret, pending.caret);
    });

    const change = (index: number, raw: string): void => {
      pendingCaret.current = null;
      // 바뀐 칸부터 끝까지를 이어진 숫자로 보고 다시 나눈다. 넘친 숫자는 다음 칸 앞으로 밀려 들어간다.
      const digits = raw.replace(/\D/g, "");
      // 받은 값이 칸 수보다 짧아도 onChange에는 항상 칸 수만큼 넘긴다.
      const next = segments.map((_, i) => values[i] ?? "");
      let carry = digits;
      for (let i = index; i < segments.length && (i === index || carry); i += 1) {
        const combined = i === index ? carry : carry + (values[i] ?? "");
        next[i] = combined.slice(0, segments[i]);
        carry = combined.slice(segments[i]);
      }
      update(next);

      // 커서는 입력한 숫자 바로 뒤. 칸 경계에 닿으면 다음 칸 처음으로 옮긴다.
      let position = digits.length;
      let target = index;
      while (target < segments.length - 1 && position >= segments[target]) {
        position -= segments[target];
        target += 1;
      }
      if (target === index) return;
      const caret = Math.min(position, segments[target]);
      // 포커스는 바로 옮기고(값이 그대로라 다시 그려지지 않아도 다음 칸으로 간다), 커서는 반영 뒤에 다시 놓는다.
      focusAt(target, caret);
      pendingCaret.current = { index: target, caret };
    };

    const keyDown = (index: number, event: React.KeyboardEvent<HTMLInputElement>): void => {
      pendingCaret.current = null;
      const input = event.currentTarget;
      const atStart = input.selectionStart === 0 && input.selectionEnd === 0;
      const atEnd = input.selectionStart === input.value.length;
      if (index > 0 && atStart && (event.key === "Backspace" || event.key === "ArrowLeft")) {
        event.preventDefault();
        focusAt(index - 1, values[index - 1]?.length ?? 0);
      } else if (index < segments.length - 1 && atEnd && event.key === "ArrowRight") {
        event.preventDefault();
        focusAt(index + 1, 0);
      }
    };

    const hasValue = values.some(Boolean);
    const clear = (): void => {
      update(empty);
      focusAt(0, 0);
    };

    const message = pickMessage(hint, error, success);
    const ariaLabel = "aria-label" in props ? props["aria-label"] : undefined;
    const ariaLabelledBy = "aria-labelledby" in props ? props["aria-labelledby"] : undefined;
    const nameRef = label ? labelId : ariaLabelledBy;
    // 칸마다 "필드 이름 + n번째 칸"으로 읽는다.
    const partText = (index: number): string => `${segments.length}칸 중 ${index + 1}번째`;
    const partName = (index: number): Pick<React.AriaAttributes, "aria-label" | "aria-labelledby"> => {
      if (ariaLabel) return { "aria-label": `${ariaLabel} ${partText(index)}` };
      return { "aria-labelledby": [nameRef, `${inputId}-part-${index}`].filter(Boolean).join(" ") };
    };

    const separatorColor = disabled ? "text-text-disabled-on" : "text-text-subtle";

    return (
      <div className={["flex flex-col gap-2", className].filter(Boolean).join(" ")}>
        {label ? (
          <label className="text-label-small text-text-subtle" htmlFor={inputId} id={labelId}>
            {label}
          </label>
        ) : null}
        <div
          aria-label={label ? undefined : ariaLabel}
          aria-labelledby={nameRef}
          className={[boxBase, style.box, fieldBox(locked, Boolean(error), fieldBoxFocusWithin)].join(" ")}
          role="group"
        >
          {segments.map((length, index) => (
            // 칸 순서는 바뀌지 않으므로 index를 key로 쓴다.
            // eslint-disable-next-line react/no-array-index-key -- 위 설명 참고
            <span className="contents" key={index}>
              {index > 0 ? (
                <span aria-hidden="true" className={`shrink-0 ${separatorColor} ${style.text}`}>
                  {separator}
                </span>
              ) : null}
              {ariaLabel ? null : (
                <span className="sr-only" id={`${inputId}-part-${index}`}>
                  {partText(index)}
                </span>
              )}
              <input
                aria-describedby={message ? messageId : undefined}
                aria-invalid={error ? true : undefined}
                autoComplete="off"
                className={[
                  "field-sizing-content min-w-0 bg-transparent outline-none",
                  fieldControlText,
                  error ? "caret-icon-danger" : "caret-icon-primary",
                  style.text,
                ].join(" ")}
                disabled={disabled}
                id={index === 0 ? inputId : `${inputId}-${index}`}
                inputMode="numeric"
                onChange={(event) => {
                  change(index, event.target.value);
                }}
                onKeyDown={(event) => {
                  keyDown(index, event);
                }}
                placeholder={placeholder?.[index] ?? "0".repeat(length)}
                readOnly={readOnly}
                ref={setInputs[index]}
                size={length}
                type={maskedSegments?.some((masked) => masked === index) ? "password" : "text"}
                value={values[index] ?? ""}
                {...partName(index)}
              />
            </span>
          ))}
          {hasValue && !locked ? <ClearButton className="ml-auto" onClick={clear} size={size} /> : null}
        </div>
        {message ? <FieldMessage id={messageId} kind={message.kind} text={message.text} /> : null}
      </div>
    );
  },
);

TextFieldMulti.displayName = "TextFieldMulti";
