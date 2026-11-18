import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { BottomSheet } from "./bottom-sheet";
import { Button } from "./button";
import { Calendar, type DateRange } from "./calendar";

// Figma 샘플과 같은 달(2025년 12월)과 공휴일로 비교한다.
const holidays = ["2025-12-25", "2026-01-01"];

const meta: Meta<typeof Calendar> = {
  title: "Inputs/Calendar",
  component: Calendar,
  args: { defaultMonth: "2025-12", holidays },
  // Figma 너비 390에서 좌우 16(시트 본문 여백)을 뺀 폭.
  decorators: [
    (Story) => (
      <div className="w-89.5">
        <Story />
      </div>
    ),
  ],
};

export default meta;

type Story = StoryObj<typeof Calendar>;

// 단일 날짜 (Figma Type=day, 10일 선택). 오늘 날짜는 보라 테두리로 표시된다.
export const Day: Story = { args: { defaultValue: "2025-12-10" } };

// 기간 (Figma Type=period, 9일~18일). 첫 클릭이 시작, 두 번째 클릭이 끝.
export const Period: Story = {
  args: { type: "period", defaultValue: { start: "2025-12-09", end: "2025-12-18" } },
};

// min/max 밖 날짜는 비활성이고, 이전/다음 버튼도 그 달에서 멈춘다.
export const MinMax: Story = {
  args: { min: "2025-12-05", max: "2026-01-20" },
};

// 공휴일(빨간 글자)과 이벤트(밑줄 + 문구)
export const HolidaysAndEvents: Story = {
  args: { events: { "2025-12-15": "이벤트", "2025-12-22": "납입일" } },
};

function ControlledPeriodDemo(): React.JSX.Element {
  const [range, setRange] = useState<DateRange>({});
  return (
    <div className="flex flex-col gap-4">
      <Calendar defaultMonth="2025-12" holidays={holidays} onChange={setRange} type="period" value={range} />
      <p className="text-body-small text-text-subtle">
        시작: {range.start ?? "없음"} / 끝: {range.end ?? "없음"}
      </p>
    </div>
  );
}

export const ControlledPeriod: Story = {
  render: () => <ControlledPeriodDemo />,
};

function SheetDemo(): React.JSX.Element {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("2025-12-10");
  return (
    <>
      <Button
        onClick={() => {
          setOpen(true);
        }}
        size="medium"
      >
        날짜 선택 열기
      </Button>
      <BottomSheet
        footer={
          <>
            <Button
              onClick={() => {
                setOpen(false);
              }}
              size="large"
              variant="tertiary"
            >
              취소
            </Button>
            <Button
              onClick={() => {
                setOpen(false);
              }}
              size="large"
            >
              적용
            </Button>
          </>
        }
        onClose={() => {
          setOpen(false);
        }}
        open={open}
        title="날짜 선택"
        type="filled"
      >
        <Calendar holidays={holidays} onChange={setValue} value={value} />
      </BottomSheet>
    </>
  );
}

// Figma 샘플처럼 BottomSheet 안에 넣은 모습. 입력 필드와 함께 쓰려면 DatePicker를 쓴다.
export const InBottomSheet: Story = {
  decorators: [],
  render: () => <SheetDemo />,
};
