import { StrictMode, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { Accordion, AccordionItem } from "./accordion";
import { BottomSheet } from "./bottom-sheet";
import { Button } from "./button";
import { Calendar } from "./calendar";
import { Modal } from "./modal";
import { Select } from "./select";
import { Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from "./table";
import { TextFieldSelect } from "./text-field-select";

// 드롭다운 목록이 overflow가 막힌 부모 안에서 잘리지 않는지 확인하는 재현 스토리.
// 목록은 Popover API로 top layer에 열린다(select-popup.tsx useTopLayerList). 미지원 브라우저에서는 여기서 잘린다.
// 바깥 상자를 스크롤하거나 창 크기를 바꾸면 목록이 트리거를 따라가고, 트리거 끝이 상자나 화면 밖으로 나가면 닫힌다.

const options = Array.from({ length: 8 }, (_, i) => ({ value: String(i + 1), label: `옵션 ${i + 1}` }));
const countryCodes = [
  { value: "82", label: "+82" },
  { value: "1", label: "+1" },
  { value: "81", label: "+81" },
];
const domains = [
  { value: "naver.com", label: "naver.com" },
  { value: "gmail.com", label: "gmail.com" },
];

const meta: Meta = {
  title: "Samples/SelectOverflow",
};

export default meta;

type Story = StoryObj;

const clipBox = "w-87.5 border border-border-neutral-light p-4";

export const OverflowHidden: Story = {
  render: () => (
    <div className={`h-36 overflow-hidden ${clipBox}`}>
      <Select label="overflow: hidden" mobileType="dropdown" options={options} />
    </div>
  ),
};

// StrictMode는 effect를 두 번 실행한다. 여닫기를 반복해도 오류 없이 열려야 한다.
export const OverflowHiddenStrictMode: Story = {
  render: () => (
    <StrictMode>
      <div className={`h-36 overflow-hidden ${clipBox}`}>
        <Select label="StrictMode" mobileType="dropdown" options={options} />
      </div>
    </StrictMode>
  ),
};

// 상자 안 내용이 넘쳐 상자가 스크롤된다. 목록을 연 채 상자를 스크롤하면 따라가고, 트리거가 상자 밖으로 나가면 닫힌다.
export const OverflowAuto: Story = {
  render: () => (
    <div className={`h-36 overflow-y-auto ${clipBox}`}>
      <Select label="overflow: auto" mobileType="dropdown" options={options} />
      <div className="h-96" />
    </div>
  ),
};

export const TextFieldSelectWidth: Story = {
  render: () => (
    <div className={`flex h-40 flex-col gap-4 overflow-hidden ${clipBox}`}>
      <TextFieldSelect
        aria-label="전화번호"
        mobileType="dropdown"
        options={countryCodes}
        selectLabel="국가번호"
      />
      <TextFieldSelect
        aria-label="이메일 아이디"
        mobileType="dropdown"
        options={domains}
        selectLabel="도메인"
        selectPosition="end"
        separator="@"
      />
    </div>
  ),
};

// 헤더 아래에서 잘리는 높이. 년·월 목록은 헤더 전체 폭으로 열린다.
export const CalendarInOverflow: Story = {
  render: () => (
    <div className={`h-20 overflow-hidden ${clipBox}`}>
      <Calendar defaultMonth="2026-11" />
    </div>
  ),
};

export const InAccordion: Story = {
  render: () => (
    <Accordion className="w-87.5" defaultValue="a">
      <AccordionItem title="선택 항목" value="a">
        <Select aria-label="Accordion 안 Select" mobileType="dropdown" options={options} />
      </AccordionItem>
      <AccordionItem title="다음 항목" value="b">
        <p>내용</p>
      </AccordionItem>
    </Accordion>
  ),
};

export const InTable: Story = {
  render: () => (
    <Table caption="Table 안 Select" className="w-87.5">
      <TableHead>
        <TableRow>
          <TableHeaderCell>항목</TableHeaderCell>
          <TableHeaderCell>선택</TableHeaderCell>
        </TableRow>
      </TableHead>
      <TableBody>
        <TableRow>
          <TableCell>옵션</TableCell>
          <TableCell>
            <Select aria-label="Table 안 Select" mobileType="dropdown" options={options} size="small" />
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
  ),
};

function ModalDemo(): React.JSX.Element {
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
      <Modal
        footer={
          <Button onClick={close} size="medium">
            확인
          </Button>
        }
        onClose={close}
        open={open}
        title="Modal 안 Select"
        type="contents"
      >
        <Select aria-label="Modal 안 Select" mobileType="dropdown" options={options} />
      </Modal>
    </>
  );
}

// Esc 한 번에 목록만 닫히고 Modal은 남아야 한다.
export const InModal: Story = { render: () => <ModalDemo /> };

function BottomSheetDemo(): React.JSX.Element {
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
        바텀시트 열기
      </Button>
      <BottomSheet onClose={close} open={open} title="BottomSheet 안 Select">
        <div className="flex flex-col gap-4">
          <Select aria-label="BottomSheet 안 Select" mobileType="dropdown" options={options} />
          <Calendar defaultMonth="2026-11" />
        </div>
      </BottomSheet>
    </>
  );
}

// 모바일(md 미만)에서는 시트가 translate로 올라온다. mobileType="dropdown"과 Calendar 년·월 목록을 확인한다.
export const InBottomSheet: Story = { render: () => <BottomSheetDemo /> };

// 화면 아래 끝에 있어 아래 공간이 모자라면 위로 연다.
export const NearViewportBottom: Story = {
  render: () => (
    <div className="fixed bottom-4 left-4 w-87.5">
      <Select aria-label="화면 아래 Select" mobileType="dropdown" options={options} />
    </div>
  ),
};
