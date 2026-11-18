import type { Meta, StoryObj } from "@storybook/react";
import { useRef, useState } from "react";
import { Button } from "./button";
import { Modal } from "./modal";
import { Toast, ToastViewport } from "./toast";
import type { ToastPosition, ToastType } from "./toast";

const meta: Meta<typeof Toast> = {
  title: "Feedback/Toast",
  component: Toast,
};

export default meta;

type Story = StoryObj<typeof Toast>;

// Figma의 image 슬롯은 아이콘이 정해지지 않아 임시 원 아이콘을 쓴다.
const sampleIcon = (
  <svg fill="none" viewBox="0 0 24 24">
    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" />
  </svg>
);

const noop = (): void => undefined;

// ToastViewport 밖에 두면 그 자리에 그려진다. 모양 확인용.
export const Types: Story = {
  render: () => (
    <div className="flex flex-col items-start gap-6">
      {(["dark", "light"] as ToastType[]).map((type) => (
        <div className="flex flex-col items-start gap-3" key={type}>
          <Toast onClose={noop} open type={type}>
            Description
          </Toast>
          <Toast icon={sampleIcon} onClose={noop} open type={type}>
            계좌 번호가 복사되었습니다.
          </Toast>
        </div>
      ))}
      <div className="w-75">
        <Toast onClose={noop} open type="light">
          네트워크 연결 상태를 확인해주세요. 잠시 후 다시 시도해 주세요.
        </Toast>
      </div>
    </div>
  ),
};

interface Item {
  id: number;
  message: string;
  open: boolean;
}

const messages = [
  "이체 완료되었습니다.",
  "계좌 번호가 복사되었습니다.",
  "네트워크 연결 상태를 확인해주세요.",
];

// 쓰는 쪽이 목록을 관리하는 예. 닫힌 토스트는 사라지는 전환이 끝나도록 남겨 두고, 다음에 추가할 때 정리한다.
function useToastList(): {
  items: Item[];
  add: () => void;
  close: (id: number) => void;
} {
  const nextId = useRef(0);
  const [items, setItems] = useState<Item[]>([]);
  const add = (): void => {
    const id = nextId.current++;
    const message = messages[id % messages.length] ?? "";
    setItems((list) => [
      ...list.filter((item) => item.open),
      { id, message, open: true },
    ]);
  };
  const close = (id: number): void => {
    setItems((list) =>
      list.map((item) => (item.id === id ? { ...item, open: false } : item)),
    );
  };
  return { items, add, close };
}

function ToastStack({
  items,
  close,
  position,
  type,
}: {
  items: Item[];
  close: (id: number) => void;
  position?: ToastPosition;
  type?: ToastType;
}): React.JSX.Element {
  return (
    <ToastViewport position={position}>
      {items.map((item) => (
        <Toast
          key={item.id}
          onClose={() => {
            close(item.id);
          }}
          open={item.open}
          type={type}
        >
          {item.message}
        </Toast>
      ))}
    </ToastViewport>
  );
}

function Demo({
  position,
  type,
}: {
  position: ToastPosition;
  type: ToastType;
}): React.JSX.Element {
  const { items, add, close } = useToastList();
  return (
    <>
      <Button onClick={add}>토스트 띄우기</Button>
      <ToastStack close={close} items={items} position={position} type={type} />
    </>
  );
}

// Figma dark 샘플: 화면 아래 가운데. 여러 번 누르면 위로 쌓인다.
export const Bottom: Story = {
  render: () => <Demo position="bottom" type="dark" />,
};

// Figma light 샘플: 화면 위 가운데에 12px 간격으로 쌓인다.
export const Top: Story = {
  render: () => <Demo position="top" type="light" />,
};

// 모달이 열려 있어도 토스트가 모달 위에 보인다.
export const OverModal: Story = {
  render: function Render() {
    const [open, setOpen] = useState(false);
    const { items, add, close } = useToastList();
    return (
      <>
        <Button
          onClick={() => {
            setOpen(true);
          }}
        >
          모달 열기
        </Button>
        <Modal
          footer={
            <>
              <Button
                onClick={() => {
                  setOpen(false);
                }}
                variant="secondary"
              >
                닫기
              </Button>
              <Button onClick={add}>복사</Button>
            </>
          }
          onClose={() => {
            setOpen(false);
          }}
          open={open}
          title="계좌 번호"
        >
          복사를 누르면 토스트가 뜹니다.
        </Modal>
        <ToastStack close={close} items={items} />
      </>
    );
  },
};
