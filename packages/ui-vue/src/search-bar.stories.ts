import type { Meta, StoryObj } from "@storybook/vue3-vite";
import { computed, reactive, ref, watchEffect } from "vue";
import { SearchBar } from "./search-bar";
import type { SearchBarAppearance, SearchBarSize } from "./search-bar";

// React 스토리(packages/ui/src/search-bar.stories.tsx)와 같은 구성이다.
// React의 defaultValue는 스토리 안의 값과 v-model로 만든다(value arg가 처음 값).
const sizes: SearchBarSize[] = ["xlarge", "large", "medium", "small"];

interface Args {
  value?: string;
  ariaLabel: string;
  size?: SearchBarSize;
  appearance?: SearchBarAppearance;
  info?: string;
  error?: string;
  success?: string;
  disabled?: boolean;
}

const meta: Meta<Args> = {
  title: "Inputs/SearchBar",
  component: SearchBar,
  args: { ariaLabel: "검색", size: "large" },
  argTypes: {
    size: { control: { type: "radio" }, options: sizes },
    appearance: { control: { type: "radio" }, options: ["line", "fill"] },
    disabled: { control: { type: "boolean" } },
  },
  // Figma 샘플 폭(350). 아래에 제안 목록이 펼쳐질 공간을 둔다.
  decorators: [() => ({ template: '<div class="h-96 w-87.5"><story /></div>' })],
  render: (args) => ({
    components: { SearchBar },
    setup: () => {
      const value = ref("");
      watchEffect(() => {
        value.value = args.value ?? "";
      });
      const props = (): Omit<Args, "value"> => {
        const { value: _value, ...rest } = args;
        return rest;
      };
      return { value, props };
    },
    template: '<SearchBar v-model="value" v-bind="props()" />',
  }),
};

export default meta;

type Story = StoryObj<Args>;

// 돋보기를 누르거나 Enter를 치면 search 이벤트가 불린다(Actions 패널).
export const Default: Story = {};

// 밑줄형. 화면 상단(앱바 자리)에 전폭으로 쓴다.
export const XLarge: Story = { args: { size: "xlarge" } };

// 채운 박스(Figma Top app bar 검색창). 평소 회색 배경에 테두리가 없고, 포커스·오류는 line과 같다.
export const Fill: Story = { args: { appearance: "fill", size: "medium" } };

export const Info: Story = { args: { info: "메시지를 입력해 주세요" } };

export const Error: Story = {
  args: { value: "검색어 입력", error: "오류가 있는 경우 입력해주세요" },
};

export const Success: Story = { args: { value: "검색어 입력", success: "확인되었습니다" } };

export const Disabled: Story = { args: { disabled: true } };

const products = ["적금", "정기예금", "주택청약", "청년도약계좌", "신용카드", "체크카드", "자동차보험"];

// 포커스하면 제안 목록이 열린다. 화살표로 고르고 Enter/클릭이면 그 검색어로 검색한다.
export const WithSuggestions: Story = {
  render: (args) => ({
    components: { SearchBar },
    setup: () => {
      const query = ref("");
      const searched = ref("");
      // 거르는 것은 쓰는 쪽이 한다. 여기서는 입력이 포함된 상품명을 보여준다.
      const suggestions = computed(() =>
        query.value ? products.filter((product) => product.includes(query.value)) : products.slice(0, 3),
      );
      return { args, query, searched, suggestions };
    },
    template: `
      <div class="flex flex-col gap-4">
        <SearchBar
          v-model="query"
          aria-label="상품 검색"
          :size="args.size"
          :suggestions="suggestions"
          @search="searched = $event"
        />
        <p class="text-body-small text-text-subtle">검색한 값: {{ searched || "없음" }}</p>
      </div>
    `,
  }),
};

// Figma의 Size x State 매트릭스(search_bar)와 비교하기 위한 전체 보기. focused는 직접 클릭해서 확인한다.
export const Matrix: Story = {
  decorators: [],
  render: () => ({
    components: { SearchBar },
    // 칸마다 v-model 값을 따로 둔다(React defaultValue처럼 입력해 볼 수 있다).
    setup: () => ({
      sizes,
      values: reactive(
        Object.fromEntries(
          sizes.flatMap((size) => [
            [`${size}-empty`, ""],
            [`${size}-info`, "검색어 입력"],
            [`${size}-success`, "검색어 입력"],
            [`${size}-error`, "검색어 입력"],
          ]),
        ) as Record<string, string>,
      ),
    }),
    template: `
      <div class="flex flex-col gap-8">
        <div v-for="size in sizes" :key="size" class="grid grid-cols-[repeat(4,16rem)] gap-6">
          <SearchBar v-model="values[size + '-empty']" aria-label="검색" :size="size" />
          <SearchBar v-model="values[size + '-info']" aria-label="검색" info="메시지를 입력해 주세요" :size="size" />
          <SearchBar v-model="values[size + '-success']" aria-label="검색" :size="size" success="확인되었습니다" />
          <SearchBar
            v-model="values[size + '-error']"
            aria-label="검색"
            error="오류가 있는 경우 입력해주세요"
            :size="size"
          />
        </div>
      </div>
    `,
  }),
};
