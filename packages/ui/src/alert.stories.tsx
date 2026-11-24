import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { Alert } from "./alert";
import type { AlertInlineStatus, AlertStatus } from "./alert";
import { Button } from "./button";

const statuses: AlertStatus[] = ["error", "warning", "success", "info"];
const inlineStatuses: AlertInlineStatus[] = ["hint", "success", "info", "error"];

const meta: Meta<typeof Alert> = {
  title: "Feedback/Alert",
  component: Alert,
  // Figma 샘플 화면 폭(390px)
  decorators: [
    (Story) => (
      <div className="w-97.5">
        <Story />
      </div>
    ),
  ],
};

export default meta;

type Story = StoryObj<typeof Alert>;

// Figma Alert__banner의 상태 4개.
export const Banner: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      {statuses.map((status) => (
        <Alert key={status} status={status}>
          메시지 내용 최대 1줄
        </Alert>
      ))}
    </div>
  ),
};

// 글이 길면 한 줄로 말줄임한다.
export const BannerLongText: Story = {
  render: () => (
    <Alert status="warning">서버 점검으로 오늘 23:00부터 내일 02:00까지 일부 서비스를 이용할 수 없습니다.</Alert>
  ),
};

// onClose를 주면 닫기 버튼이 생긴다(Figma 디자인에는 없고 가이드에만 있다).
export const BannerClosable: Story = {
  render: function Render() {
    const [open, setOpen] = useState(true);
    return open ? (
      <Alert
        onClose={() => {
          setOpen(false);
        }}
        status="info"
      >
        새로운 서비스가 출시되었습니다.
      </Alert>
    ) : (
      <Button
        onClick={() => {
          setOpen(true);
        }}
        size="small"
        variant="secondary"
      >
        다시 보이기
      </Button>
    );
  },
};

// Figma Alert__contents의 상태 4개와 여러 줄.
export const Contents: Story = {
  render: () => (
    <div className="flex flex-col gap-4 px-5">
      {statuses.map((status) => (
        <Alert key={status} status={status} type="contents">
          정보를 입력해주세요.
        </Alert>
      ))}
      <Alert status="info" type="contents">
        입력한 정보는 본인 확인에만 사용되며, 확인이 끝나면 즉시 삭제됩니다. 자세한 내용은 개인정보 처리방침을 확인해
        주세요.
      </Alert>
    </div>
  ),
};

// Figma Alert__inline의 상태 4개.
export const Inline: Story = {
  render: () => (
    <div className="flex flex-col gap-4 px-5">
      {inlineStatuses.map((status) => (
        <Alert key={status} status={status} type="inline">
          {
            {
              hint: "입력시 필요한 정보를 입력해 주세요",
              success: "확인되었습니다",
              info: "메세지를 입력해 주세요",
              error: "오류가 있는 경우 입력해주세요",
            }[status]
          }
        </Alert>
      ))}
    </div>
  ),
};
