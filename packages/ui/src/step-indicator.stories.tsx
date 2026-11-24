import type { Meta, StoryObj } from "@storybook/react";
import { createContext, useContext, useState } from "react";
import { Button } from "./button";
import { StepIndicator } from "./step-indicator";
import type { StepItem, StepLinkProps } from "./step-indicator";

const steps: StepItem[] = [
  { title: "약관 동의", description: "필수 약관" },
  { title: "본인 인증", description: "휴대폰 인증" },
  { title: "정보 입력", description: "기본 정보" },
  { title: "계좌 선택", description: "출금 계좌" },
  { title: "가입 완료" },
];

const simpleSteps: StepItem[] = [
  "약관 동의",
  "본인 인증",
  "정보 입력",
  "계좌 선택",
  "비밀번호 설정",
  "확인",
  "가입 완료",
].map((title) => ({ title }));

const meta: Meta<typeof StepIndicator> = {
  title: "Navigation/StepIndicator",
  component: StepIndicator,
  args: { steps, current: 2, type: "horizontal", "aria-label": "계좌 개설 단계" },
  argTypes: {
    type: { control: { type: "radio" }, options: ["simple", "horizontal", "vertical"] },
    current: { control: { type: "range", min: 1, max: 8, step: 1 } },
  },
  decorators: [
    (Story) => (
      <div className="w-87.5">
        <Story />
      </div>
    ),
  ],
};

export default meta;

type Story = StoryObj<typeof StepIndicator>;

// Figma 샘플: 폭 350에 4단계.
export const Horizontal: Story = { args: { steps: steps.slice(0, 4) } };

// Figma 샘플: 7단계.
export const Vertical: Story = {
  args: {
    type: "vertical",
    steps: [
      ...steps.slice(0, 4),
      { title: "비밀번호 설정", description: "숫자 6자리" },
      { title: "확인" },
      { title: "가입 완료" },
    ],
  },
};

// Figma 샘플: 숫자 원 7개(단계 이름은 스크린리더만 읽는다).
export const Simple: Story = { args: { type: "simple", steps: simpleSteps, current: 3 } };

// 긴 라벨은 줄바꿈하고 높이가 늘어난다.
export const LongLabel: Story = {
  args: {
    steps: [
      { title: "약관 동의", description: "서비스 이용 약관과 개인정보 수집·이용 동의" },
      { title: "본인 인증과 추가 확인 절차", description: "휴대폰" },
      { title: "정보 입력" },
    ],
  },
};

// href를 준 단계는 링크가 된다(여기서는 완료 단계 2개). 모양은 같고 Tab으로 이동할 수 있다.
export const WithLinks: Story = {
  args: {
    current: 3,
    steps: steps.slice(0, 4).map((step, index) => (index < 2 ? { ...step, href: `#step-${index + 1}` } : step)),
  },
};

// linkAs로 라우터 링크(예: Next.js Link)를 넘긴다. 이 예시는 이동 대신 누른 주소를 아래에 보여 준다.
export const CustomLink: Story = {
  render: function Render(args) {
    const [clicked, setClicked] = useState("");
    return (
      <NavigateContext.Provider value={setClicked}>
        <div className="flex flex-col gap-6">
          <StepIndicator {...args} linkAs={RouterLink} />
          <StepIndicator {...args} linkAs={RouterLink} type="simple" />
          <p className="text-body-small text-text-subtle">누른 링크: {clicked || "없음"}</p>
        </div>
      </NavigateContext.Provider>
    );
  },
  args: {
    current: 3,
    steps: steps.slice(0, 4).map((step, index) => ({ ...step, href: `/signup/step-${index + 1}` })),
  },
};

// 라우터 링크 흉내. 렌더마다 새로 만들면 링크가 다시 마운트되어 포커스를 잃으므로 모듈에 둔다.
const NavigateContext = createContext<(href: string) => void>(() => undefined);

function RouterLink({ href, className, children, "aria-current": ariaCurrent }: StepLinkProps): React.JSX.Element {
  const navigate = useContext(NavigateContext);
  return (
    <a
      aria-current={ariaCurrent}
      className={className}
      href={href}
      onClick={(event) => {
        event.preventDefault();
        navigate(href);
      }}
    >
      {children}
    </a>
  );
}

// 다음·이전으로 현재 단계를 바꾼다. 마지막 다음은 모두 완료.
export const Interactive: Story = {
  render: function Render(args) {
    const [current, setCurrent] = useState(1);
    return (
      <div className="flex flex-col gap-6">
        <StepIndicator {...args} current={current} />
        <StepIndicator {...args} current={current} type="simple" />
        <div className="flex gap-2">
          <Button
            onClick={() => {
              setCurrent((value) => Math.max(1, value - 1));
            }}
            size="small"
            variant="secondary"
          >
            이전
          </Button>
          <Button
            onClick={() => {
              setCurrent((value) => Math.min(args.steps.length + 1, value + 1));
            }}
            size="small"
            variant="secondary"
          >
            다음
          </Button>
        </div>
      </div>
    );
  },
};
