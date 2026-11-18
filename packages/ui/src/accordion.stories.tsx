import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { Accordion, AccordionItem } from "./accordion";
import type { AccordionSize } from "./accordion";

const meta: Meta<typeof Accordion> = {
  title: "Data Display/Accordion",
  component: Accordion,
};

export default meta;

type Story = StoryObj<typeof Accordion>;

const faqs = [
  {
    value: "limit",
    title: "이체 한도는 어떻게 바꾸나요?",
    body: "앱의 전체 메뉴 > 이체 > 이체 한도 변경에서 바꿀 수 있습니다.",
  },
  {
    value: "fee",
    title: "타행 이체 수수료가 있나요?",
    body: "모바일 이체는 횟수와 관계없이 수수료가 없습니다.",
  },
  {
    value: "cancel",
    title: "예약 이체를 취소하고 싶어요",
    body: "이체 예정일 전날까지 예약 이체 조회에서 취소할 수 있습니다.",
  },
  {
    value: "night",
    title: "밤늦게도 이체할 수 있나요? 점검 시간이 궁금합니다",
    body: "매일 23:50~00:10에는 은행 점검으로 이체가 잠시 멈춥니다.",
  },
];

function Body({ children }: { children: React.ReactNode }): React.JSX.Element {
  return <p className="text-body-medium text-text-subtle">{children}</p>;
}

const sizes: AccordionSize[] = ["large", "medium"];

// 토글형(기본): 하나만 열리고, 열린 항목을 다시 누르면 닫힌다.
export const Single: Story = {
  render: () => (
    <div className="flex flex-col gap-10">
      {sizes.map((size) => (
        <Accordion
          className="w-87.5"
          defaultValue="limit"
          key={size}
          size={size}
        >
          {faqs.map((faq) => (
            <AccordionItem key={faq.value} title={faq.title} value={faq.value}>
              <Body>{faq.body}</Body>
            </AccordionItem>
          ))}
        </Accordion>
      ))}
    </div>
  ),
};

// 멀티형: 여러 항목을 동시에 열 수 있다. 마지막 항목은 disabled.
export const Multiple: Story = {
  render: () => (
    <Accordion
      className="w-87.5"
      defaultValue={["limit", "fee"]}
      type="multiple"
    >
      {faqs.map((faq, index) => (
        <AccordionItem
          disabled={index === faqs.length - 1}
          key={faq.value}
          title={faq.title}
          value={faq.value}
        >
          <Body>{faq.body}</Body>
        </AccordionItem>
      ))}
    </Accordion>
  ),
};

// 스토리용 아이콘. Figma 샘플은 자리표시자(icon/blank)라 실제 아이콘은 쓰는 쪽이 넣는다.
function QuestionIcon(): React.JSX.Element {
  return (
    <svg
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeWidth={1.5}
      viewBox="0 0 24 24"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5V14M12 17h.01" />
    </svg>
  );
}

// 제목 앞 아이콘(Figma medium 샘플). 24px, 제목과 간격 8.
export const WithIcon: Story = {
  render: () => (
    <Accordion className="w-87.5" defaultValue="limit" size="medium">
      {faqs.map((faq) => (
        <AccordionItem
          icon={<QuestionIcon />}
          key={faq.value}
          title={faq.title}
          value={faq.value}
        >
          <Body>{faq.body}</Body>
        </AccordionItem>
      ))}
    </Accordion>
  ),
};

// 본문 좌우 여백. 기본(true)은 제목과 시작 위치를 맞추고, false는 Figma 시안처럼 왼쪽 끝에서 시작한다(medium만 차이).
export const ContentInset: Story = {
  render: () => (
    <div className="flex flex-col gap-10">
      {[true, false].map((inset) => (
        <div className="flex w-87.5 flex-col gap-2" key={String(inset)}>
          <p className="text-body-small text-text-subtle">{`contentInset={${String(inset)}}`}</p>
          <Accordion contentInset={inset} defaultValue="limit" size="medium">
            {faqs.slice(0, 2).map((faq) => (
              <AccordionItem
                key={faq.value}
                title={faq.title}
                value={faq.value}
              >
                <Body>{faq.body}</Body>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      ))}
    </div>
  ),
};

// 제어 컴포넌트: 열린 항목을 바깥에서 관리한다.
export const Controlled: Story = {
  render: function Render() {
    const [open, setOpen] = useState<string | null>(null);
    return (
      <div className="flex w-87.5 flex-col gap-4">
        <p className="text-body-small text-text-subtle">{`열린 항목: ${open ?? "없음"}`}</p>
        <Accordion onChange={setOpen} size="medium" value={open}>
          {faqs.slice(0, 3).map((faq) => (
            <AccordionItem key={faq.value} title={faq.title} value={faq.value}>
              <Body>{faq.body}</Body>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    );
  },
};
