// TextField, Textarea, Select, TextFieldSelect가 함께 쓰는 입력 필드 공용 조각. exports에 등록하지 않는 내부 모듈이다.

/** mousedown 기본 동작을 막아 지금 포커스(입력, 셀렉트 트리거)를 유지한다. 누른 요소 때문에 blur가 생기지 않게 할 때 쓴다. */
export const keepFocus = (event: React.MouseEvent): void => {
  event.preventDefault();
};

// 오류, 잠금(disabled/read only) 박스. 포커스 상태는 선택자가 달라(focus-within, focus) 각 컴포넌트에 둔다.
// 테두리는 항상 1px이고, 2px로 보이는 상태는 안쪽 그림자 1px을 더해 입력 위치가 움직이지 않게 한다.
const fieldBoxError =
  "border-input-border-error bg-input-surface " +
  "shadow-[inset_0_0_0_1px_var(--color-input-border-error)]";
const fieldBoxLocked = "border-input-border-disabled bg-input-surface-disabled";

/** 박스 안 요소(input, button)에 포커스가 있으면 보라색 2px로 보이는 기본 박스. TextField, Select, TextFieldSelect가 쓴다. */
export const fieldBoxFocusWithin =
  "border-input-border bg-input-surface " +
  "focus-within:border-input-border-active " +
  "focus-within:shadow-[inset_0_0_0_1px_var(--color-input-border-active)]";

/** 박스 상태 클래스. 잠금, 오류, 기본(포커스 포함, 컴포넌트가 넘김) 순으로 우선한다. */
export function fieldBox(
  locked: boolean,
  invalid: boolean,
  normal: string,
): string {
  if (locked) return fieldBoxLocked;
  if (invalid) return fieldBoxError;
  return normal;
}

// 입력 글자 색. 오류여도 글자 색은 그대로이고 테두리와 메시지로만 표시한다.
export const fieldControlText =
  "text-text-basic placeholder:text-text-disabled " +
  "disabled:text-text-disabled-on disabled:placeholder:text-text-disabled-on " +
  "read-only:text-text-subtle";

export type MessageKind = "hint" | "error" | "success";

const messageStyle: Record<MessageKind, { icon: string; text: string }> = {
  hint: { icon: "text-text-subtle", text: "text-text-subtle" },
  error: { icon: "text-icon-danger", text: "text-text-danger" },
  success: { icon: "text-icon-success", text: "text-text-success" },
};

/** 오류가 힌트, 완료보다 우선한다. 표시할 메시지가 없으면 undefined. */
export function pickMessage(
  hint?: string,
  error?: string,
  success?: string,
): { kind: MessageKind; text: string } | undefined {
  if (error) return { kind: "error", text: error };
  if (success) return { kind: "success", text: success };
  if (hint) return { kind: "hint", text: hint };
  return undefined;
}

// 상태 아이콘(16px 영역에 13.33px 원). 원 색은 text 색, 안쪽 기호는 흰색이다.
function StatusIcon({ kind }: { kind: MessageKind }): React.JSX.Element {
  return (
    <svg
      aria-hidden="true"
      className={`size-4 shrink-0 ${messageStyle[kind].icon}`}
      fill="none"
      viewBox="-1.3333 -1.3333 16 16"
    >
      {kind === "hint" ? (
        <>
          <circle
            cx="6.6667"
            cy="6.6667"
            r="6.1"
            stroke="currentColor"
            strokeWidth="1.1"
          />
          <path
            d="M6.6667 6V9.6M6.6667 3.9V4.4"
            stroke="currentColor"
            strokeLinecap="round"
            strokeWidth="1.2"
          />
        </>
      ) : (
        <>
          <circle cx="6.6667" cy="6.6667" fill="currentColor" r="6.6667" />
          <path
            className="fill-icon-inverse"
            clipRule="evenodd"
            d={
              kind === "error"
                ? "M5.04327 4.28967C4.83499 4.08139 4.4973 4.08139 4.28902 4.28967C4.08074 4.49795 4.08074 4.83564 4.28902 5.04392L5.91242 6.66732L4.29006 8.28967C4.08178 8.49795 4.08178 8.83564 4.29006 9.04392C4.49834 9.2522 4.83603 9.2522 5.04431 9.04392L6.66667 7.42157L8.28902 9.04392C8.4973 9.2522 8.83499 9.2522 9.04327 9.04392C9.25155 8.83564 9.25155 8.49795 9.04327 8.28967L7.42091 6.66732L9.04431 5.04392C9.25259 4.83564 9.25259 4.49795 9.04431 4.28967C8.83603 4.08139 8.49834 4.08139 8.29006 4.28967L6.66667 5.91307L5.04327 4.28967Z"
                : "M9.16861 4.22632C9.4118 4.39251 9.47424 4.72437 9.30805 4.96757L6.57472 8.96757C6.48519 9.09859 6.34197 9.18293 6.18397 9.19769C6.02597 9.21245 5.86961 9.15608 5.75737 9.04391L4.08966 7.37724C3.88132 7.16903 3.88121 6.83134 4.08943 6.62299C4.29764 6.41465 4.63533 6.41454 4.84367 6.62276L6.0567 7.83503L8.42736 4.36577C8.59355 4.12257 8.92541 4.06014 9.16861 4.22632Z"
            }
            fillRule="evenodd"
          />
        </>
      )}
    </svg>
  );
}

/** 상태 아이콘과 메시지 한 줄. */
export function FieldMessage({
  id,
  kind,
  text,
  className,
}: {
  id: string;
  kind: MessageKind;
  text: string;
  className?: string;
}): React.JSX.Element {
  return (
    <p
      className={[
        "flex items-start gap-1 text-label-xsmall",
        messageStyle[kind].text,
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      id={id}
    >
      <span className="flex items-center pt-0.5">
        <StatusIcon kind={kind} />
      </span>
      <span className="min-w-0 flex-1 break-words">{text}</span>
    </p>
  );
}
