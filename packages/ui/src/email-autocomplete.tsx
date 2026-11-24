// TextField의 이메일 도메인 자동완성(emailDomains). exports에 등록하지 않는 내부 모듈이다.

import { useRef, useState } from "react";
import { setInputValue, type FieldSize, useMergedRef } from "./field-input";
import { keepFocus } from "./field-message";
import { HighlightMatch, listBase, listPlacement, listSizes, optionBase, useListPlacement } from "./select-popup";

/** 한국에서 많이 쓰는 이메일 도메인. 앞에 있을수록 먼저 보인다(정확한 통계가 아니라 사용 경향 기준). */
export const defaultEmailDomains = [
  "naver.com",
  "gmail.com",
  "daum.net",
  "hanmail.net",
  "kakao.com",
  "nate.com",
  "hotmail.com",
  "outlook.com",
  "icloud.com",
  "yahoo.com",
  "korea.com",
  "dreamwiz.com",
];

/** 한 번에 보여줄 도메인 수. */
const limit = 5;

/**
 * 입력값의 `@` 뒤 글자로 시작하는 도메인만 목록 순서대로 고른다(글자가 중간에 든 도메인은 넣지 않는다).
 * `@`가 없거나 아이디가 비었거나, 이미 후보와 정확히 같으면 빈 배열이다.
 * 맞는 후보가 없으면 빈 배열이라 목록이 닫히고, 입력한 도메인을 그대로 쓴다(직접 입력).
 */
function matchEmailDomains(value: string, domains: string[]): string[] {
  const at = value.indexOf("@");
  if (at <= 0) return [];
  const query = value.slice(at + 1).toLowerCase();
  if (query.includes("@") || domains.some((domain) => domain === query)) return [];
  return domains.filter((domain) => domain.startsWith(query)).slice(0, limit);
}

type InputHandlers = Pick<React.InputHTMLAttributes<HTMLInputElement>, "onChange" | "onKeyDown" | "onFocus" | "onBlur">;

interface EmailAutocompleteOptions extends InputHandlers {
  /** 꺼져 있으면 넘긴 핸들러와 ref만 그대로 돌려준다. */
  domains: string[] | undefined;
  inputId: string;
  locked: boolean;
  size: FieldSize;
  value: React.InputHTMLAttributes<HTMLInputElement>["value"];
  defaultValue: React.InputHTMLAttributes<HTMLInputElement>["defaultValue"];
  ref: React.ForwardedRef<HTMLInputElement>;
}

/**
 * 입력에 펼칠 props(combobox 속성, 핸들러, ref)와 목록 요소를 돌려준다.
 * 목록은 `position: relative`인 박스 감싸개 안에 둔다. 키보드는 입력이 처리한다(aria-activedescendant, SearchBar와 같은 방식).
 */
export function useEmailAutocomplete({
  domains,
  inputId,
  locked,
  size,
  value,
  defaultValue,
  ref,
  onChange,
  onKeyDown,
  onFocus,
  onBlur,
}: EmailAutocompleteOptions): {
  inputProps: InputHandlers &
    Pick<
      React.InputHTMLAttributes<HTMLInputElement>,
      "role" | "aria-autocomplete" | "aria-controls" | "aria-expanded" | "aria-activedescendant"
    > & { ref: React.Ref<HTMLInputElement> };
  open: boolean;
  list: React.ReactNode;
} {
  const listId = `${inputId}-domains`;
  const optionId = (index: number): string => `${inputId}-domain-${index}`;
  const inputRef = useRef<HTMLInputElement | null>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const setRef = useMergedRef(inputRef, ref);

  // 제어 컴포넌트면 value를, 아니면 입력 이벤트로 현재 글자를 따라간다.
  const [typed, setTyped] = useState(defaultValue === undefined ? "" : String(defaultValue));
  const text = value === undefined ? typed : String(value);
  // 포커스, 입력에서 열고 blur, Esc, 선택에서 닫는다.
  const [expanded, setExpanded] = useState(false);
  const [activeState, setActiveState] = useState(-1);
  const options = domains && !locked ? matchEmailDomains(text, domains) : [];
  // 입력 이벤트 없이 후보가 줄 수 있다(부모가 value를 바꿈, emailDomains 변경). 범위를 넘으면 선택 없음으로 본다.
  const active = activeState < options.length ? activeState : -1;
  const open = expanded && options.length > 0;
  const placement = useListPlacement(open, listRef, options.length);

  if (!domains) return { inputProps: { onChange, onKeyDown, onFocus, onBlur, ref }, open: false, list: null };

  const setOpen = (next: boolean): void => {
    setExpanded(next);
    setActiveState(-1);
  };

  // 후보는 "@"까지의 입력(아이디@)에 도메인을 붙인 완성 주소다.
  const prefix = text.slice(0, text.indexOf("@") + 1);
  // 고르면 완성 주소로 바꾼다(onChange가 불린다).
  const choose = (domain: string): void => {
    const input = inputRef.current;
    if (input) setInputValue(input, prefix + domain);
    setOpen(false);
  };

  const sizeStyle = listSizes[size];

  return {
    open,
    inputProps: {
      role: "combobox",
      "aria-autocomplete": "list",
      "aria-expanded": open,
      "aria-controls": open ? listId : undefined,
      "aria-activedescendant": open && active >= 0 ? optionId(active) : undefined,
      ref: setRef,
      onChange: (event) => {
        setTyped(event.target.value);
        setOpen(true);
        onChange?.(event);
      },
      onFocus: (event) => {
        setOpen(true);
        onFocus?.(event);
      },
      onBlur: (event) => {
        setOpen(false);
        onBlur?.(event);
      },
      onKeyDown: (event) => {
        onKeyDown?.(event);
        if (event.defaultPrevented || event.nativeEvent.isComposing || !open) return;
        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
          event.preventDefault();
          const next = event.key === "ArrowDown" ? Math.min(active + 1, options.length - 1) : Math.max(active - 1, -1);
          setActiveState(next);
          if (next >= 0) document.getElementById(optionId(next))?.scrollIntoView({ block: "nearest" });
        } else if (event.key === "Enter" && active >= 0) {
          event.preventDefault();
          choose(options[active]);
        } else if (event.key === "Escape") {
          // Modal 안에서도 Modal이 함께 닫히지 않게 한다.
          event.preventDefault();
          setOpen(false);
        }
      },
    },
    list: open ? (
      <ul
        aria-label="이메일 도메인"
        className={`${listBase} ${listPlacement[placement]} ${sizeStyle.list}`}
        id={listId}
        // 목록을 눌러도 입력 포커스를 유지해 blur로 닫히지 않게 한다.
        onMouseDown={keepFocus}
        ref={listRef}
        role="listbox"
      >
        {options.map((domain, index) => (
          // 키보드는 입력(aria-activedescendant)이 처리한다.
          // eslint-disable-next-line jsx-a11y/click-events-have-key-events -- 위 설명 참고
          <li
            aria-selected={index === active}
            className={[
              optionBase,
              sizeStyle.option,
              "text-text-basic",
              index === active ? "bg-action-neutral-hover" : "",
            ]
              .filter(Boolean)
              .join(" ")}
            id={optionId(index)}
            key={domain}
            onClick={() => {
              choose(domain);
            }}
            onPointerMove={(event) => {
              if (event.pointerType === "mouse") setActiveState(index);
            }}
            role="option"
          >
            {/* 아이디와 함께 보여 무엇이 채워질지 알 수 있게 하고, 이미 입력한 부분은 primary 색으로 구분한다. */}
            <span className="min-w-0 flex-1 truncate">
              <HighlightMatch query={text} text={prefix + domain} />
            </span>
          </li>
        ))}
      </ul>
    ) : null,
  };
}
