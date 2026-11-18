import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { Button } from "./button";
import { BottomSheet, type BottomSheetProps } from "./bottom-sheet";

type DemoProps = Omit<BottomSheetProps, "open" | "onClose" | "footer"> & {
  /** 스토리 컨트롤용: 하단 버튼 개수 */
  buttons: 0 | 1 | 2;
  /** 스토리 컨트롤용: 본문 줄 수(많으면 본문이 스크롤된다) */
  lines: number;
};

// 열기 버튼과 열림 상태를 가진 데모. md 이상 너비에서는 가운데 카드로 열린다.
function Demo({ buttons, lines, ...props }: DemoProps): React.JSX.Element {
  const [open, setOpen] = useState(false);
  const close = (): void => {
    setOpen(false);
  };
  const footer =
    buttons === 0 ? undefined : (
      <>
        {buttons === 2 ? (
          <Button onClick={close} variant="tertiary">
            취소
          </Button>
        ) : null}
        <Button onClick={close}>확인</Button>
      </>
    );
  return (
    <>
      <Button
        onClick={() => {
          setOpen(true);
        }}
        size="medium"
      >
        바텀시트 열기
      </Button>
      <BottomSheet {...props} footer={footer} onClose={close} open={open}>
        <div className="flex flex-col gap-4 text-body-medium text-text-basic">
          {Array.from({ length: lines }, (_, i) => (
            <p key={i}>본문 내용 {i + 1}</p>
          ))}
        </div>
      </BottomSheet>
    </>
  );
}

const meta: Meta<typeof Demo> = {
  title: "Overlay/BottomSheet",
  component: Demo,
  args: { title: "타이틀", type: "floating", height: "flexible", buttons: 2, lines: 2 },
  argTypes: {
    type: { control: { type: "radio" }, options: ["floating", "filled"] },
    height: { control: { type: "radio" }, options: ["flexible", "fixed"] },
    buttons: { control: { type: "radio" }, options: [0, 1, 2] },
    lines: { control: { type: "number", min: 1 } },
  },
};

export default meta;

type Story = StoryObj<typeof Demo>;

export const Floating: Story = {};

export const Filled: Story = { args: { type: "filled" } };

export const Fixed: Story = { args: { height: "fixed" } };

// 내용이 길면 화면 위 80px까지 커지고 본문만 스크롤된다. 하단 버튼은 고정.
export const LongContent: Story = { args: { lines: 40 } };

// 하단 버튼 없이 닫기 버튼, Esc, 딤 클릭으로 닫는다.
export const WithoutFooter: Story = { args: { buttons: 0 } };
