// 입력 컴포넌트(Checkbox, Radio, Toggle, TextField, Textarea 등)가 쓰는 내부 조각이다(exports에 넣지 않는다).
// React는 className만 바깥에 두고 나머지 props(name, required, aria-*, 리스너 등)를 안쪽 input에 펼친다.
// Vue 속성 상속을 그대로 두면 이것들이 바깥 요소(label)에 붙어 폼 제출과 접근성이 깨진다.
// 그래서 컴포넌트는 inheritAttrs를 끄고, 템플릿에서 $attrs.class와 $attrs.style은 바깥에,
// 이 함수가 돌려주는 나머지는 input에 붙인다. useAttrs()는 반응형이 아니라 computed로 감싸지 않고 템플릿에서 부른다.
// 템플릿에서는 v-bind를 type, role, checked, value 같은 내부 값보다 앞에 둬 쓰는 쪽 속성이 덮지 못하게 한다.
// 쓰는 쪽 값이 이겨야 하는 기본값(예: TextField의 autocomplete)만 v-bind 앞에 둔다.
// 값은 v-model로만 주고 checked, type, role, value는 넘기지 않는다(React는 타입으로 막는다).
export function inputAttrs(attrs: Record<string, unknown>): Record<string, unknown> {
  const { class: _class, style: _style, ...rest } = attrs;
  return rest;
}
