import type { Meta, StoryObj } from "@storybook/vue3-vite";
import { Avatar } from "./avatar";
import type { AvatarSize } from "./avatar";

// React 스토리(packages/ui/src/avatar.stories.tsx)와 같은 구성이다.
const sizes: AvatarSize[] = ["xsmall", "small", "medium", "large", "xlarge"];

// 스토리용 프로필 이미지(외부 주소 대신 인라인 SVG).
const photo = `data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72"><rect width="72" height="72" fill="#b8a3e0"/><circle cx="36" cy="28" r="12" fill="#fff"/><path d="M14 66c4-14 14-20 22-20s18 6 22 20" fill="#fff"/></svg>',
)}`;

interface Args {
  size: AvatarSize;
  name: string;
  badge: string;
}

const meta: Meta<Args> = {
  title: "Data Display/Avatar",
  args: { size: "medium", name: "홍길동", badge: "" },
  argTypes: { size: { control: { type: "radio" }, options: sizes } },
  render: (args) => ({
    components: { Avatar },
    setup: () => ({ args }),
    template: '<Avatar v-bind="args" :badge="args.badge || undefined" />',
  }),
};

export default meta;

type Story = StoryObj<Args>;

export const Default: Story = {};

// 크기별: 이미지 없음(이니셜), 이미지, 배지(xsmall, small은 점, medium 이상은 N)
export const Sizes: Story = {
  render: () => ({
    components: { Avatar },
    setup: () => ({
      sizes,
      rows: [
        { key: "initial", props: {} },
        { key: "image", props: { src: photo } },
        { key: "badge", props: { src: photo, badge: "새 알림" } },
      ],
    }),
    template: `
      <div class="flex flex-col gap-6">
        <div v-for="row in rows" :key="row.key" class="flex items-end gap-4">
          <Avatar v-for="size in sizes" :key="size" name="홍길동" :size="size" v-bind="row.props" />
        </div>
      </div>
    `,
  }),
};

// 이미지를 불러오지 못하면 이니셜로 바뀐다.
export const BrokenImage: Story = {
  args: { name: "Kim", size: "large" },
  render: (args) => ({
    components: { Avatar },
    setup: () => ({ args }),
    template: '<Avatar :name="args.name" :size="args.size" src="/not-found.png" />',
  }),
};
