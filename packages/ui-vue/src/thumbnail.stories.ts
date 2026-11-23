import type { Meta, StoryObj } from "@storybook/vue3-vite";
import { Thumbnail } from "./thumbnail";
import type { ThumbnailRatio } from "./thumbnail";

// React 스토리(packages/ui/src/thumbnail.stories.tsx)와 같은 구성이다.
const ratios: ThumbnailRatio[] = ["1:1", "4:3", "16:9", "3:4"];

// 스토리용 풍경 이미지(외부 주소 대신 인라인 SVG). 가운데 해가 있어 비율마다 잘리는 모습을 볼 수 있다.
const photo = `data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 120"><rect width="160" height="120" fill="#b8d4f0"/><circle cx="80" cy="50" r="18" fill="#ffd36b"/><path d="M0 120V82l40-28 34 24 30-20 56 38v24z" fill="#6f9f6a"/></svg>',
)}`;

interface Args {
  ratio: ThumbnailRatio;
  alt: string;
  src: string;
}

const meta: Meta<Args> = {
  title: "Data Display/Thumbnail",
  args: { ratio: "1:1", alt: "산과 해가 있는 풍경", src: photo },
  argTypes: { ratio: { control: { type: "radio" }, options: ratios } },
  render: (args) => ({
    components: { Thumbnail },
    setup: () => ({ args }),
    template: '<div class="w-60"><Thumbnail v-bind="args" /></div>',
  }),
};

export default meta;

type Story = StoryObj<Args>;

export const Default: Story = {};

// 비율별. 폭은 부모(240px)를 따르고 높이는 비율로 정해진다.
export const Ratios: Story = {
  render: () => ({
    components: { Thumbnail },
    setup: () => ({ ratios, photo }),
    template: `
      <div class="flex flex-wrap items-start gap-6">
        <div v-for="ratio in ratios" :key="ratio" class="flex w-60 flex-col gap-2">
          <Thumbnail :alt="ratio + ' 풍경'" :ratio="ratio" :src="photo" />
          <span class="text-label-small text-text-subtle">{{ ratio }}</span>
        </div>
      </div>
    `,
  }),
};

// 이미지가 없거나 불러오지 못하면 빈 회색 박스를 보여 준다.
export const NoImage: Story = {
  render: () => ({
    components: { Thumbnail },
    template: `
      <div class="flex flex-wrap items-start gap-6">
        <div class="w-60"><Thumbnail alt="이미지 없음" ratio="4:3" /></div>
        <div class="w-60"><Thumbnail alt="불러오지 못한 이미지" ratio="4:3" src="/not-found.png" /></div>
      </div>
    `,
  }),
};
