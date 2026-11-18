import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { Button } from "./button";
import { ButtonText } from "./button-text";
import { Modal, type ModalProps } from "./modal";

// 이미지 자리표시자(Figma image/dummy)
const dummyImage = <div aria-hidden="true" className="bg-surface-neutral-subtler" />;

const subText =
  "사용자의 주 흐름을 일시적으로 중단시키고, 특정 작업을 완료하거나 중요한 정보에 집중하게 할 때 사용합니다";

type DemoProps = Omit<ModalProps, "open" | "onClose" | "footer"> & {
  footer?: (close: () => void) => React.ReactNode;
};

// 열기 버튼과 열림 상태를 가진 데모. footer는 닫기 함수를 받아 버튼을 만든다.
function Demo({ footer, ...props }: DemoProps): React.JSX.Element {
  const [open, setOpen] = useState(false);
  const close = (): void => {
    setOpen(false);
  };
  return (
    <>
      <Button
        onClick={() => {
          setOpen(true);
        }}
        size="medium"
      >
        모달 열기
      </Button>
      <Modal {...(props as ModalProps)} footer={footer?.(close)} onClose={close} open={open} />
    </>
  );
}

const twoButtons = (close: () => void): React.ReactNode => (
  <>
    <Button onClick={close} size="medium" variant="tertiary">
      취소
    </Button>
    <Button onClick={close} size="medium">
      확인
    </Button>
  </>
);

const meta: Meta<typeof Demo> = {
  title: "Overlay/Modal",
  component: Demo,
};

export default meta;

type Story = StoryObj<typeof Demo>;

// Figma sample "Image + text". message 버튼은 Figma대로 medium, contents와 full은 large(기본값)다.
export const Message: Story = {
  args: { type: "message", title: "타이틀", children: subText, image: dummyImage, footer: twoButtons },
};

// Figma sample "Only text"
export const MessageOnlyText: Story = {
  args: { type: "message", title: "타이틀", footer: twoButtons },
};

// Figma sample "Contents"
export const Contents: Story = {
  args: {
    type: "contents",
    title: "타이틀",
    children: subText,
    image: dummyImage,
    footer: (close) => (
      <>
        <Button onClick={close}>버튼</Button>
        <ButtonText onClick={close} size="medium" variant="secondary">
          오늘 하루 그만 보기
        </ButtonText>
      </>
    ),
  },
};

const longBody = (
  <div className="flex flex-col gap-4 text-body-medium text-text-basic">
    {Array.from({ length: 30 }, (_, i) => (
      <p key={i}>본문 내용 {i + 1}</p>
    ))}
  </div>
);

// Figma에 없는 추가 형태. 헤더와 하단 버튼은 고정, 본문만 스크롤된다.
export const Full: Story = {
  args: {
    type: "full",
    title: "타이틀",
    children: longBody,
    footer: (close) => (
      <>
        <Button onClick={close} variant="tertiary">
          취소
        </Button>
        <Button onClick={close}>확인</Button>
      </>
    ),
  },
};

// 하단 버튼 없이 헤더의 닫기 버튼과 Esc로 닫는다.
export const FullWithoutFooter: Story = {
  args: { type: "full", title: "타이틀", children: longBody },
};
