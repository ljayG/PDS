import { computed, ref } from "vue";
import type { Ref } from "vue";

// TextField의 이메일 도메인 자동완성(emailDomains). 내부 조각이다(exports에 넣지 않는다).
// @acme/ui email-autocomplete.tsx의 동작을 composable로 옮겼다. 목록 마크업은 TextField 템플릿이 그린다.
// 키보드는 입력이 처리한다(aria-activedescendant, SearchBar와 같은 방식).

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

export function useEmailAutocomplete(options: {
  /** 꺼져 있으면(undefined) 목록이 열리지 않는다. */
  domains: () => string[] | undefined;
  inputId: () => string;
  locked: () => boolean;
  /** 입력 값(v-model). 고르면 완성 주소로 바꾼다. */
  model: Ref<string>;
}): {
  enabled: Ref<boolean>;
  open: Ref<boolean>;
  options: Ref<string[]>;
  active: Ref<number>;
  listId: Ref<string>;
  optionId: (index: number) => string;
  prefix: Ref<string>;
  setActive: (index: number) => void;
  choose: (domain: string) => void;
  onInput: () => void;
  onFocus: () => void;
  onBlur: () => void;
  onKeydown: (event: KeyboardEvent) => void;
} {
  const listId = computed(() => `${options.inputId()}-domains`);
  const optionId = (index: number): string => `${options.inputId()}-domain-${index}`;
  const enabled = computed(() => options.domains() !== undefined);

  // 포커스, 입력에서 열고 blur, Esc, 선택에서 닫는다.
  const expanded = ref(false);
  const activeState = ref(-1);
  const matched = computed(() => {
    const domains = options.domains();
    return domains && !options.locked() ? matchEmailDomains(options.model.value, domains) : [];
  });
  // 입력 이벤트 없이 후보가 줄 수 있다(부모가 값을 바꿈, emailDomains 변경). 범위를 넘으면 선택 없음으로 본다.
  const active = computed(() => (activeState.value < matched.value.length ? activeState.value : -1));
  const open = computed(() => expanded.value && matched.value.length > 0);

  const setOpen = (next: boolean): void => {
    expanded.value = next;
    activeState.value = -1;
  };

  // 후보는 "@"까지의 입력(아이디@)에 도메인을 붙인 완성 주소다.
  const prefix = computed(() => options.model.value.slice(0, options.model.value.indexOf("@") + 1));

  const choose = (domain: string): void => {
    options.model.value = prefix.value + domain;
    setOpen(false);
  };

  const onKeydown = (event: KeyboardEvent): void => {
    if (event.defaultPrevented || event.isComposing || !open.value) return;
    const count = matched.value.length;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const next = event.key === "ArrowDown" ? Math.min(active.value + 1, count - 1) : Math.max(active.value - 1, -1);
      activeState.value = next;
      if (next >= 0) document.getElementById(optionId(next))?.scrollIntoView({ block: "nearest" });
    } else if (event.key === "Enter" && active.value >= 0) {
      event.preventDefault();
      choose(matched.value[active.value]);
    } else if (event.key === "Escape") {
      // Modal 안에서도 Modal이 함께 닫히지 않게 한다.
      event.preventDefault();
      setOpen(false);
    }
  };

  return {
    enabled,
    open,
    options: matched,
    active,
    listId,
    optionId,
    prefix,
    setActive: (index) => {
      activeState.value = index;
    },
    choose,
    onInput: () => {
      if (enabled.value) setOpen(true);
    },
    onFocus: () => {
      if (enabled.value) setOpen(true);
    },
    onBlur: () => {
      setOpen(false);
    },
    onKeydown,
  };
}
