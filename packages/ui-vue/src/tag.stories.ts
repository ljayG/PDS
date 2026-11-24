import type { Meta, StoryObj } from "@storybook/vue3-vite";
import { ref } from "vue";
import { TagButton, TagSorting } from "./tag";
import type { TagSize } from "./tag";

// React 스토리(packages/ui/src/tag.stories.tsx)와 같은 구성이다.
const sizes: TagSize[] = ["large", "medium", "small"];

const meta: Meta<typeof TagSorting> = {
  title: "Data Display/Tag",
  component: TagSorting,
};

export default meta;

type Story = StoryObj<typeof TagSorting>;

const noop = (): void => undefined;

export const Sorting: Story = {
  render: () => ({
    components: { TagSorting },
    setup: () => ({ sizes, noop }),
    template: `
      <div class="flex flex-col items-start gap-4">
        <div v-for="size in sizes" :key="size" class="flex items-center gap-2">
          <TagSorting :size="size" text="sorting-tag" @click="noop" @delete="noop" />
          <TagSorting :size="size" text="삭제 없음" @click="noop" />
          <TagSorting :size="size" text="표시만" />
        </div>
      </div>
    `,
  }),
};

export const Button: Story = {
  render: () => ({
    components: { TagButton },
    setup: () => ({ sizes }),
    template: `
      <div class="flex flex-col items-start gap-4">
        <TagButton v-for="size in sizes" :key="size" :size="size">#tag-button</TagButton>
      </div>
    `,
  }),
};

// Figma 샘플(11365:1794): 추천 태그, 줄바꿈 gap 8px
export const RecommendedSample: Story = {
  render: () => ({
    components: { TagButton },
    setup: () => ({
      tags: [
        "#삼성전자",
        "#애플",
        "#코스피",
        "#연금저축",
        "#ISA",
        "#ETF",
        "#배당주",
        "#금리",
        "#환율",
        "#리포트",
        "#뉴스",
      ],
    }),
    template: `
      <div class="flex w-87.5 flex-col gap-4">
        <span class="text-heading-xsmall font-semibold text-text-basic">추천 태그</span>
        <div class="flex flex-wrap gap-2">
          <TagButton v-for="tag in tags" :key="tag">{{ tag }}</TagButton>
        </div>
      </div>
    `,
  }),
};

// Figma 샘플(11365:1783): 최근 검색어. 글자를 누르면 다시 검색, x를 누르면 지운다.
export const RecentSample: Story = {
  render: () => ({
    components: { TagSorting },
    setup: () => {
      const keywords = ref(["카드 발급 조건", "적금 금리", "환율", "연금저축", "ISA"]);
      const remove = (keyword: string): void => {
        keywords.value = keywords.value.filter((item) => item !== keyword);
      };
      return { keywords, remove, noop };
    },
    template: `
      <div class="flex w-87.5 flex-col gap-4">
        <span class="text-heading-small font-semibold text-text-basic">최근 검색어</span>
        <div class="flex flex-wrap gap-2">
          <TagSorting v-for="keyword in keywords" :key="keyword" :text="keyword" @click="noop" @delete="remove(keyword)" />
        </div>
      </div>
    `,
  }),
};
