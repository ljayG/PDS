import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { Avatar } from "./avatar";
import { Button } from "./button";
import { Modal } from "./modal";
import { Snackbar, SnackbarViewport } from "./snackbar";
import type { SnackbarPosition, SnackbarProps } from "./snackbar";

const meta: Meta<typeof Snackbar> = {
  title: "Feedback/Snackbar",
  component: Snackbar,
};

export default meta;

type Story = StoryObj<typeof Snackbar>;

const noop = (): void => undefined;

const image = <Avatar name="PDS" size="medium" />;

// Figma Additional Elements(none, arrow, button)와 이미지 유무. SnackbarViewport 밖에 두면 그 자리에 그려진다.
export const Variants: Story = {
  render: () => (
    <div className="flex w-87.5 flex-col gap-4">
      <Snackbar
        description="Description 최대 2줄까지 작성 가능"
        image={image}
        onClose={noop}
        open
        title="중요 내용 입력"
      />
      <Snackbar
        action={{ type: "arrow", label: "이체 내역 보기", onClick: noop }}
        description="Description 최대 2줄까지 작성 가능"
        image={image}
        onClose={noop}
        open
        title="중요 내용 입력"
      />
      <Snackbar
        action={{ type: "button", label: "버튼", onClick: noop }}
        description="Description 최대 2줄까지 작성 가능"
        image={image}
        onClose={noop}
        open
        title="중요 내용 입력"
      />
      <Snackbar
        action={{ type: "button", label: "실행 취소", onClick: noop }}
        onClose={noop}
        open
        title="알림을 삭제했어요"
      />
      <Snackbar
        action={{ type: "arrow", label: "내 관심 상품 보기", onClick: noop }}
        description="찜한 상품은 내 관심 상품에서 언제든 다시 볼 수 있고, 가격이 바뀌면 알림으로 알려 드립니다. 설명은 두 줄을 넘으면 말줄임합니다."
        onClose={noop}
        open
        title="관심 상품에 담았어요. 제목이 길면 줄바꿈합니다"
      />
    </div>
  ),
};

function Demo({
  position,
  duration,
}: {
  position: SnackbarPosition;
  duration?: SnackbarProps["duration"];
}): React.JSX.Element {
  const [open, setOpen] = useState(false);
  const [log, setLog] = useState("");
  return (
    <div className="flex flex-col items-start gap-4">
      <Button
        onClick={() => {
          setOpen(true);
        }}
      >
        이체 취소하기
      </Button>
      <p className="text-body-small text-text-subtle">{log || " "}</p>
      <SnackbarViewport position={position}>
        <Snackbar
          action={{
            type: "button",
            label: "이체 내역 확인",
            onClick: () => {
              setLog("이체 내역 확인을 눌렀습니다.");
            },
          }}
          description="취소한 금액은 바로 출금 계좌로 돌아갑니다."
          duration={duration}
          onClose={() => {
            setOpen(false);
          }}
          open={open}
          title="이체를 취소했어요"
        />
      </SnackbarViewport>
    </div>
  );
}

// Figma 가이드: 화면 아래. 액션 버튼이 있어 저절로 닫히지 않고(WCAG 2.2.1), 버튼을 누르면 닫힌다.
export const Bottom: Story = {
  render: () => <Demo position="bottom" />,
};

// Figma 샘플 화면: 화면 위(끝에서 40, 좌우 20).
export const Top: Story = {
  render: () => <Demo position="top" />,
};

// duration을 주면 액션이 있어도 그 시간 뒤 닫힌다. 마우스를 올리거나 버튼에 포커스가 있으면 멈춘다.
export const AutoClose: Story = {
  render: () => <Demo duration={5000} position="bottom" />,
};

// 모달이 열린 동안에는 바깥이 비활성이라 스낵바 액션을 누를 수 없다. 모달을 닫고 스낵바를 띄운다.
export const AfterModal: Story = {
  render: function Render() {
    const [modal, setModal] = useState(false);
    const [open, setOpen] = useState(false);
    const [log, setLog] = useState("");
    return (
      <div className="flex flex-col items-start gap-4">
        <Button
          onClick={() => {
            setModal(true);
          }}
        >
          모달 열기
        </Button>
        <p className="text-body-small text-text-subtle">{log || " "}</p>
        <Modal
          footer={
            <Button
              onClick={() => {
                setModal(false);
                setOpen(true);
              }}
            >
              삭제
            </Button>
          }
          onClose={() => {
            setModal(false);
          }}
          open={modal}
          title="알림 삭제"
        >
          삭제를 누르면 모달이 닫히고 스낵바가 뜹니다.
        </Modal>
        <SnackbarViewport>
          <Snackbar
            action={{
              type: "button",
              label: "실행 취소",
              onClick: () => {
                setLog("실행 취소를 눌렀습니다.");
              },
            }}
            onClose={() => {
              setOpen(false);
            }}
            open={open}
            title="알림을 삭제했어요"
          />
        </SnackbarViewport>
      </div>
    );
  },
};
