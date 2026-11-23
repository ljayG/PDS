import type { Meta, StoryObj } from "@storybook/vue3-vite";
import { Spinner } from "./spinner";
import type { SpinnerSize } from "./spinner";

// React 스토리(packages/ui/src/spinner.stories.tsx)와 같은 구성이다.
// InComponent(TextField, Button 안)는 TextField가 필요해 Vue TextField를 옮기는 2단계에서 추가한다.
const sizes: SpinnerSize[] = [16, 20, 24, 32, 40, 48];

const meta: Meta<typeof Spinner> = {
  title: "Feedback/Spinner",
  component: Spinner,
  args: { size: 48, label: "로딩 중" },
  argTypes: { size: { control: { type: "radio" }, options: sizes } },
};

export default meta;

type Story = StoryObj<typeof Spinner>;

export const Default: Story = {};

// Figma size-test: 크기 6단계(간격 24, 위 정렬).
export const Sizes: Story = {
  render: () => ({
    components: { Spinner },
    setup: () => ({ sizes }),
    template: `
      <div class="flex items-start gap-6">
        <Spinner v-for="size in sizes" :key="size" :size="size" />
      </div>
    `,
  }),
};

// Figma 샘플 "페이지 내부에 위치가 잡혀 있는 경우": 48px 아래 안내 문구 2줄(18px SemiBold, 간격 24).
// 문구가 화면에 보이므로 Spinner의 label과 겹치지 않게 문구를 상태 영역 밖에 둔다.
export const WithMessage: Story = {
  render: () => ({
    components: { Spinner },
    template: `
      <div class="flex w-97.5 flex-col items-center gap-6 px-5 pt-20">
        <Spinner label="정보를 확인하는 중" />
        <p class="text-center text-heading-xsmall font-semibold text-text-basic">
          정보를 확인하고 있습니다.
          <br />
          잠시만 기다려 주세요
        </p>
      </div>
    `,
  }),
};

// Figma 샘플 "리스트에서 사용되는 경우": 행 오른쪽 끝 24px.
export const InList: Story = {
  render: () => ({
    components: { Spinner },
    setup: () => ({ items: ["기기 설정 확인 중", "연결 상태 양호한지 확인 중", "테스트 알림 전송 시도 중"] }),
    template: `
      <ul class="flex w-87.5 flex-col gap-6">
        <li v-for="text in items" :key="text" class="flex items-center justify-between text-body-medium text-text-basic">
          {{ text }}
          <Spinner :label="text" :size="24" />
        </li>
      </ul>
    `,
  }),
};
