// TextField, Textarea, Select, TextFieldSelect, SearchBar, DatePicker, TextFieldMulti가 함께 쓰는 입력 필드 공용 조각.
// 상태 아이콘과 메시지(StatusIcon, FieldMessage)는 Alert도 쓴다. exports에 등록하지 않는 내부 모듈이다.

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

/** 박스 안 요소(input, button)에 포커스가 있으면 보라색 2px로 보이는 기본 박스. TextField, Select, TextFieldSelect, SearchBar가 쓴다. */
export const fieldBoxFocusWithin =
  "border-input-border bg-input-surface " +
  "focus-within:border-input-border-active " +
  "focus-within:shadow-[inset_0_0_0_1px_var(--color-input-border-active)]";

/**
 * 채운 박스(Figma Text_field__full Type=fill, Top app bar 검색창). 평소는 회색 배경에 테두리가 없고, 포커스는 기본 박스와 같다.
 * 테두리는 투명 1px로 남겨 상태가 바뀌어도 입력 위치가 움직이지 않게 한다. TextField(full), SearchBar가 쓴다.
 */
const fieldBoxFill =
  "border-transparent bg-input-surface-gray " +
  "focus-within:border-input-border-active focus-within:bg-input-surface " +
  "focus-within:shadow-[inset_0_0_0_1px_var(--color-input-border-active)]";
// 채운 박스의 잠금 상태. 테두리 없이 비활성 배경만 둔다.
const fieldBoxFillLocked = "border-transparent bg-input-surface-disabled";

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

/** focus-within 박스(line) 또는 채운 박스(fill)의 상태 클래스. TextField, SearchBar가 쓴다. fill 잠금은 fill용 잠금 모양이다. */
export function fieldBoxWithin(locked: boolean, invalid: boolean, fill: boolean): string {
  if (fill && locked) return fieldBoxFillLocked;
  return fieldBox(locked, invalid, fill ? fieldBoxFill : fieldBoxFocusWithin);
}

// 입력 글자 색. 오류여도 글자 색은 그대로이고 테두리와 메시지로만 표시한다.
export const fieldControlText =
  "text-text-basic placeholder:text-text-disabled " +
  "disabled:text-text-disabled-on disabled:placeholder:text-text-disabled-on " +
  "read-only:text-text-subtle";

export type MessageKind = "hint" | "info" | "error" | "success";

const messageStyle: Record<MessageKind, { icon: string; text: string }> = {
  hint: { icon: "text-text-subtle", text: "text-text-subtle" },
  // 파란 안내(Figma alert info).
  info: { icon: "text-icon-information", text: "text-text-information" },
  error: { icon: "text-icon-danger", text: "text-text-danger" },
  success: { icon: "text-icon-success", text: "text-text-success" },
};

/** 오류, 완료, 안내 순으로 우선한다. 안내 종류는 기본 회색 hint, 파란 안내면 info. 표시할 메시지가 없으면 undefined. */
export function pickMessage(
  hint?: string,
  error?: string,
  success?: string,
  hintKind: "hint" | "info" = "hint",
): { kind: MessageKind; text: string } | undefined {
  if (error) return { kind: "error", text: error };
  if (success) return { kind: "success", text: success };
  if (hint) return { kind: hintKind, text: hint };
  return undefined;
}

// 채운 원 안의 흰 기호(13.33px 원 기준 좌표).
const glyphs: Record<Exclude<MessageKind, "hint">, string> = {
  // Figma icon/system-info의 점과 몸통 path 2개를 이었다.
  info: "M6.59948 4.96068C7.04131 4.96068 7.39948 4.60251 7.39948 4.16068C7.39948 3.71885 7.04131 3.36068 6.59948 3.36068C6.15765 3.36068 5.79948 3.71885 5.79948 4.16068C5.79948 4.60251 6.15765 4.96068 6.59948 4.96068Z M5.59948 5.62077C5.52584 5.62077 5.46615 5.68046 5.46615 5.7541V6.28743C5.46615 6.36107 5.52584 6.42077 5.59948 6.42077H6.06719C6.14083 6.42077 6.20052 6.48046 6.20052 6.5541V9.0625H5.46667C5.39303 9.0625 5.33333 9.1222 5.33333 9.19583V9.72917C5.33333 9.8028 5.39303 9.8625 5.46667 9.8625H7.86667C7.9403 9.8625 8 9.8028 8 9.72917V9.19583C8 9.1222 7.9403 9.0625 7.86667 9.0625H7.40052V5.7541C7.40052 5.68046 7.34083 5.62077 7.26719 5.62077H5.59948Z",
  error:
    "M5.04327 4.28967C4.83499 4.08139 4.4973 4.08139 4.28902 4.28967C4.08074 4.49795 4.08074 4.83564 4.28902 5.04392L5.91242 6.66732L4.29006 8.28967C4.08178 8.49795 4.08178 8.83564 4.29006 9.04392C4.49834 9.2522 4.83603 9.2522 5.04431 9.04392L6.66667 7.42157L8.28902 9.04392C8.4973 9.2522 8.83499 9.2522 9.04327 9.04392C9.25155 8.83564 9.25155 8.49795 9.04327 8.28967L7.42091 6.66732L9.04431 5.04392C9.25259 4.83564 9.25259 4.49795 9.04431 4.28967C8.83603 4.08139 8.49834 4.08139 8.29006 4.28967L6.66667 5.91307L5.04327 4.28967Z",
  success:
    "M9.16861 4.22632C9.4118 4.39251 9.47424 4.72437 9.30805 4.96757L6.57472 8.96757C6.48519 9.09859 6.34197 9.18293 6.18397 9.19769C6.02597 9.21245 5.86961 9.15608 5.75737 9.04391L4.08966 7.37724C3.88132 7.16903 3.88121 6.83134 4.08943 6.62299C4.29764 6.41465 4.63533 6.41454 4.84367 6.62276L6.0567 7.83503L8.42736 4.36577C8.59355 4.12257 8.92541 4.06014 9.16861 4.22632Z",
};

// Figma icon/system-warning(24 기준): 둥근 삼각형과 그 안의 흰 느낌표.
const warningShape = "M11.1704 2.49351C11.5391 1.8355 12.4609 1.8355 12.8296 2.49351L22.3702 19.5195C22.7389 20.1775 22.278 21 21.5406 21H2.45939C1.72195 21 1.26105 20.1775 1.62977 19.5195L11.1704 2.49351Z";
const warningGlyph = "M12.5 16C12.7761 16 13 16.2239 13 16.5V17.5C13 17.7761 12.7761 18 12.5 18H11.5C11.2239 18 11 17.7761 11 17.5V16.5C11 16.2239 11.2239 16 11.5 16H12.5ZM12.5 8C12.7761 8 13 8.22386 13 8.5V14.5C13 14.7761 12.7761 15 12.5 15H11.5C11.2239 15 11 14.7761 11 14.5V8.5C11 8.22386 11.2239 8 11.5 8H12.5Z";

/** 상태 종류. 입력 필드 메시지(MessageKind)에 Alert의 warning을 더했다. */
type StatusKind = MessageKind | "warning";

/** 상태 아이콘(16px 영역에 13.33px 원). 원 색은 상태 색, 안쪽 기호는 흰색이다. warning은 삼각형이다. FieldMessage, Alert가 쓴다. */
export function StatusIcon({ kind }: { kind: StatusKind }): React.JSX.Element {
  if (kind === "warning") {
    return (
      <svg aria-hidden="true" className="size-4 shrink-0 text-icon-warning" fill="none" viewBox="0 0 24 24">
        <path d={warningShape} fill="currentColor" />
        <path className="fill-icon-inverse" d={warningGlyph} />
      </svg>
    );
  }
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
            d={glyphs[kind]}
            fillRule="evenodd"
          />
        </>
      )}
    </svg>
  );
}

/** 상태 아이콘과 메시지 한 줄. 입력 필드(aria-describedby용 id)와 Alert inline(role)이 쓴다. */
export function FieldMessage({
  id,
  kind,
  text,
  role,
  className,
}: {
  id?: string;
  kind: MessageKind;
  text: React.ReactNode;
  role?: "alert" | "status";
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
      role={role}
    >
      <span className="flex items-center pt-0.5">
        <StatusIcon kind={kind} />
      </span>
      <span className="min-w-0 flex-1 break-words">{text}</span>
    </p>
  );
}

/** aria-describedby용 id들을 공백으로 잇는다. 쓰는 쪽이 넘긴 값과 내부 메시지 id를 함께 읽게 한다(덮어쓰지 않는다). */
export function joinIds(...ids: (string | false | undefined)[]): string | undefined {
  return ids.filter(Boolean).join(" ") || undefined;
}
