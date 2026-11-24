import type { Meta, StoryObj } from "@storybook/vue3-vite";
import { defineComponent, h, ref, watch } from "vue";
import { Chip, ChipCard, ChipGroup } from "./chip";
import type { ChipGroupType, ChipIndicator, ChipSize } from "./chip";

// React 스토리(packages/ui/src/chip.stories.tsx)와 같은 구성이다.
// React의 defaultValue는 스토리 안의 값과 v-model로 만든다(single은 string, multi는 string[]).
const sizes: ChipSize[] = ["large", "medium", "small"];
const indicators: ChipIndicator[] = ["border", "check"];

interface PlaygroundArgs {
  type: ChipGroupType;
  size: ChipSize;
  indicator: ChipIndicator;
  disabled: boolean;
}

const meta: Meta<PlaygroundArgs> = {
  title: "Selection/Chip",
  args: { type: "single", size: "large", indicator: "border", disabled: false },
  argTypes: {
    type: { control: { type: "radio" }, options: ["single", "multi"] },
    size: { control: { type: "radio" }, options: sizes },
    indicator: { control: { type: "radio" }, options: indicators },
    disabled: { control: { type: "boolean" } },
  },
};

export default meta;

type Story = StoryObj<PlaygroundArgs>;

const regions = ["전체", "서울", "경기", "인천"];

export const Default: Story = {
  render: (args) => ({
    components: { Chip, ChipGroup },
    setup: () => {
      // type을 바꾸면 v-model 모양(string, string[])이 달라져 처음 값으로 되돌린다.
      const initial = (): string | string[] => (args.type === "multi" ? ["전체"] : "전체");
      const value = ref(initial());
      watch(
        () => args.type,
        () => {
          value.value = initial();
        },
      );
      return { args, regions, value };
    },
    template: `
      <ChipGroup
        :key="args.type"
        v-model="value"
        aria-label="이용 지역"
        :disabled="args.disabled"
        :indicator="args.indicator"
        :size="args.size"
        :type="args.type"
      >
        <Chip v-for="region in regions" :key="region" :value="region">{{ region }}</Chip>
      </ChipGroup>
    `,
  }),
};

// single 선택 표시 두 가지: 테두리(Figma 변형)와 체크(Figma 가이드)
export const SingleIndicators: Story = {
  render: () => ({
    components: { Chip, ChipGroup },
    setup: () => ({ indicators, items: ["택배", "방문", "퀵"], picks: ref({ border: "택배", check: "택배" }) }),
    template: `
      <div class="flex flex-col gap-6">
        <ChipGroup
          v-for="indicator in indicators"
          :key="indicator"
          v-model="picks[indicator]"
          :aria-label="'수령방법 ' + indicator"
          :indicator="indicator"
          type="single"
        >
          <Chip v-for="item in items" :key="item" :value="item">{{ item }}</Chip>
        </ChipGroup>
      </div>
    `,
  }),
};

const HeartIcon = defineComponent({
  props: { filled: { type: Boolean, default: false } },
  setup: (props) => () =>
    h(
      "svg",
      {
        fill: props.filled ? "currentColor" : "none",
        stroke: "currentColor",
        "stroke-width": 1.5,
        viewBox: "0 0 24 24",
      },
      [h("path", { d: "M12 20s-7-4.35-7-10a4 4 0 0 1 7-2.65A4 4 0 0 1 19 10c0 5.65-7 10-7 10Z" })],
    ),
});

export const WithIcon: Story = {
  render: () => ({
    components: { Chip, ChipGroup, HeartIcon },
    setup: () => ({ sizes, picks: ref({ large: ["a"], medium: ["a"], small: ["a"] }) }),
    template: `
      <div class="flex flex-col gap-4">
        <ChipGroup v-for="size in sizes" :key="size" v-model="picks[size]" :aria-label="'관심 ' + size" :size="size" type="multi">
          <Chip v-for="value in ['a', 'b']" :key="value" :value="value">
            chip unit
            <template #icon><HeartIcon /></template>
            <template #checked-icon><HeartIcon filled /></template>
          </Chip>
        </ChipGroup>
      </div>
    `,
  }),
};

export const Disabled: Story = {
  render: () => ({
    components: { Chip, ChipGroup },
    setup: () => ({ single: ref("b"), multi: ref(["b"]) }),
    template: `
      <div class="flex flex-col gap-4">
        <ChipGroup v-model="single" aria-label="single 비활성" type="single">
          <Chip value="a">사용 가능</Chip>
          <Chip disabled value="b">선택된 비활성</Chip>
          <Chip disabled value="c">비활성</Chip>
        </ChipGroup>
        <ChipGroup v-model="multi" aria-label="multi 비활성" type="multi">
          <Chip value="a">사용 가능</Chip>
          <Chip disabled value="b">선택된 비활성</Chip>
          <Chip disabled value="c">비활성</Chip>
        </ChipGroup>
      </div>
    `,
  }),
};

const dummyImage = '<span class="block border border-border-neutral-light bg-surface-neutral-subtler" />';

export const CardGrid: Story = {
  render: () => ({
    components: { ChipCard, ChipGroup },
    setup: () => ({
      labels: ["레이블", "레이블", "레이블", "글자가 몇글자까지 들어갈까", "레이블", "레이블"],
      value: ref(["2"]),
    }),
    template: `
      <div class="w-87.5">
        <ChipGroup v-model="value" aria-label="상품 선택" type="multi">
          <ChipCard v-for="(label, index) in labels" :key="index" :value="String(index)">
            {{ label }}
            <template #image>${dummyImage}</template>
          </ChipCard>
        </ChipGroup>
      </div>
    `,
  }),
};

export const CardList: Story = {
  render: () => ({
    components: { ChipCard, ChipGroup },
    setup: () => ({ value: ref("b") }),
    template: `
      <div class="w-87.5">
        <ChipGroup v-model="value" aria-label="계좌 선택" class="flex-col" type="single">
          <ChipCard v-for="item in ['a', 'b', 'c']" :key="item" layout="list" :value="item">
            레이블
            <template #image>${dummyImage}</template>
            <template #description>레이블</template>
          </ChipCard>
          <ChipCard disabled layout="list" value="d">
            비활성
            <template #image>${dummyImage}</template>
            <template #description>레이블</template>
          </ChipCard>
        </ChipGroup>
      </div>
    `,
  }),
};

export const CardWithoutCheck: Story = {
  render: () => ({
    components: { ChipCard, ChipGroup },
    setup: () => ({ value: ref("a") }),
    template: `
      <div class="w-87.5">
        <ChipGroup v-model="value" aria-label="옵션" type="single">
          <ChipCard v-for="item in ['a', 'b', 'c']" :key="item" :show-check="false" :value="item">
            레이블
            <template #image>${dummyImage}</template>
          </ChipCard>
        </ChipGroup>
      </div>
    `,
  }),
};

// Figma 샘플(11364:50966): 390px 화면, 좌우 20px 여백
export const Sample: Story = {
  render: () => ({
    components: { Chip, ChipGroup },
    setup: () => ({
      regions,
      colors: ["all", "black", "yellow", "red", "brown", "blue", "orange", "green", "white", "purple"],
      region: ref("전체"),
      picked: ref(["all", "black", "yellow"]),
    }),
    template: `
      <div class="flex w-97.5 flex-col gap-6 px-5">
        <div class="flex flex-col gap-2">
          <span id="sample-region" class="text-label-small text-text-subtle">이용 지역</span>
          <ChipGroup v-model="region" aria-labelledby="sample-region" type="single">
            <Chip v-for="item in regions" :key="item" class="flex-1" :value="item">{{ item }}</Chip>
          </ChipGroup>
        </div>
        <div class="flex flex-col gap-2">
          <span id="sample-color" class="text-label-small text-text-subtle">색상</span>
          <ChipGroup v-model="picked" aria-labelledby="sample-color" size="medium" type="multi">
            <Chip v-for="color in colors" :key="color" :value="color">{{ color }}</Chip>
          </ChipGroup>
        </div>
      </div>
    `,
  }),
};
