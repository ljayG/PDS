<script setup lang="ts">
import { computed } from "vue";

// 목록 항목 글자 안에서 입력한 글자와 처음 일치하는 부분(대소문자 무시, 위치 무관)을 primary 색으로 칠한다.
// 내부 조각이다(exports에 넣지 않는다). @acme/ui select-popup.tsx의 HighlightMatch. 이메일 자동완성과 SearchBar 제안이 쓴다.
// 색만 바뀌므로 스크린리더는 항목 글자를 그대로 읽는다. 같은 부분이 없으면 그대로 보여준다.
// 템플릿을 한 줄로 쓴 것은 글자 앞뒤에 공백이 끼지 않게 하기 위해서다.
const { text, query } = defineProps<{ text: string; query: string }>();

const parts = computed(() => {
  const start = query ? text.toLowerCase().indexOf(query.toLowerCase()) : -1;
  if (start < 0) return { before: text, match: "", after: "" };
  const end = start + query.length;
  return { before: text.slice(0, start), match: text.slice(start, end), after: text.slice(end) };
});
</script>

<!-- eslint-disable-next-line vue/singleline-html-element-content-newline, vue/max-attributes-per-line -->
<template>
  {{ parts.before }}<span v-if="parts.match" class="text-text-primary">{{ parts.match }}</span
  >{{ parts.after }}
</template>
