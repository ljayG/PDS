import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { DatePicker, type DateRange } from "./date-picker";

const holidays = ["2025-12-25", "2026-01-01"];

const meta: Meta<typeof DatePicker> = {
  title: "Inputs/DatePicker",
  component: DatePicker,
  args: { label: "레이블", hint: "입력시 필요한 정보를 입력해 주세요", holidays },
  argTypes: {
    size: { control: { type: "radio" }, options: ["large", "medium", "small"] },
    disabled: { control: { type: "boolean" } },
    readOnly: { control: { type: "boolean" } },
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

type Story = StoryObj<typeof DatePicker>;

// 날짜를 직접 입력(2025.12.10, 20251210 등)하거나, 달력 아이콘으로 시트를 열어 고른다.
// 시트에서는 적용을 눌러야 필드에 들어간다. md 이상에서는 가운데 카드로 열린다.
export const Default: Story = {};

export const WithValue: Story = { args: { defaultValue: "2025-12-10" } };

// 기간: 시작과 끝을 모두 골라야 적용 버튼이 켜진다.
export const Period: Story = {
  args: { type: "period", defaultValue: { start: "2025-12-09", end: "2025-12-18" } },
};

export const MinMax: Story = {
  args: { min: "2025-12-05", max: "2026-01-20", defaultValue: "2025-12-10" },
};

export const Error: Story = { args: { error: "오류가 있는 경우 입력해주세요" } };

export const Disabled: Story = { args: { disabled: true } };

export const ReadOnly: Story = { args: { readOnly: true, defaultValue: "2025-12-10", hint: undefined } };

function ControlledDemo(): React.JSX.Element {
  const [date, setDate] = useState("");
  const [range, setRange] = useState<DateRange>({});
  return (
    <div className="flex flex-col gap-6">
      <DatePicker holidays={holidays} label="납입일" onChange={setDate} value={date} />
      <DatePicker
        holidays={holidays}
        label="조회 기간"
        onChange={setRange}
        type="period"
        value={range}
      />
      <p className="text-body-small text-text-subtle">
        납입일: {date || "없음"} / 기간: {range.start ?? "없음"} ~ {range.end ?? "없음"}
      </p>
    </div>
  );
}

// 제어 컴포넌트: 적용된 값을 바깥 상태로 관리한다.
export const Controlled: Story = {
  render: () => <ControlledDemo />,
};
