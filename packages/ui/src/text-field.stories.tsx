import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { TextField } from "./text-field";
import type { TextFieldAlign, TextFieldSize } from "./text-field";
import { TextFieldSelect } from "./text-field-select";

const sizes: TextFieldSize[] = ["large", "medium", "small"];
const aligns: TextFieldAlign[] = ["left", "right"];

const meta: Meta<typeof TextField> = {
  title: "TextField",
  component: TextField,
  args: {
    label: "레이블",
    placeholder: "내용을 입력하세요",
    hint: "입력시 필요한 정보를 입력해 주세요",
    size: "large",
    align: "left",
  },
  argTypes: {
    size: { control: { type: "radio" }, options: sizes },
    align: { control: { type: "radio" }, options: aligns },
    disabled: { control: { type: "boolean" } },
    readOnly: { control: { type: "boolean" } },
  },
  decorators: [
    (Story) => (
      <div className="w-90">
        <Story />
      </div>
    ),
  ],
};

export default meta;

type Story = StoryObj<typeof TextField>;

export const Default: Story = {};

// 입력하면 포커스 상태(보라색 테두리)와 지우기 버튼을 볼 수 있다.
export const WithValue: Story = { args: { defaultValue: "입력 값" } };

export const Error: Story = {
  args: { defaultValue: "입력 값", error: "오류가 있는 경우 입력해주세요" },
};

export const Success: Story = {
  args: { defaultValue: "입력 값", success: "메시지를 입력해 주세요" },
};

export const Disabled: Story = { args: { disabled: true } };

export const ReadOnly: Story = {
  args: { readOnly: true, defaultValue: "입력 값", hint: undefined },
};

// 오른쪽 정렬과 단위 (Figma Align=right)
export const RightWithUnit: Story = { args: { align: "right", unit: "원" } };

// 제어 컴포넌트에서도 지우기 버튼이 값을 비워야 한다.
function ControlledField(
  args: React.ComponentProps<typeof TextField>,
): React.JSX.Element {
  const [value, setValue] = useState("입력 값");
  return (
    <TextField
      {...args}
      onChange={(event) => {
        setValue(event.target.value);
      }}
      value={value}
    />
  );
}

export const Controlled: Story = {
  render: (args) => <ControlledField {...args} />,
};

// 라벨 없이 쓰는 형태. 접근 가능한 이름(aria-label)이 필수다.
export const WithoutLabel: Story = {
  render: (args) => (
    <TextField
      align={args.align}
      aria-label="검색어"
      placeholder="검색어를 입력하세요"
      size={args.size}
    />
  ),
};

// Figma의 Size x Align x State 매트릭스(text_field)와 비교하기 위한 전체 보기.
// focused는 입력창을 직접 클릭해서 확인한다.
export const Matrix: Story = {
  decorators: [],
  render: () => (
    <div className="flex flex-col gap-8">
      {aligns.map((align) =>
        sizes.map((size) => (
          <div
            className="grid grid-cols-[repeat(5,22.5rem)] gap-6"
            key={`${align}-${size}`}
          >
            <TextField
              align={align}
              hint="입력시 필요한 정보를 입력해 주세요"
              label="레이블"
              placeholder="내용을 입력하세요"
              size={size}
              unit={align === "right" ? "원" : undefined}
            />
            <TextField
              align={align}
              defaultValue="입력 값"
              error="오류가 있는 경우 입력해주세요"
              label="레이블"
              size={size}
              unit={align === "right" ? "원" : undefined}
            />
            <TextField
              align={align}
              defaultValue="입력 값"
              label="레이블"
              size={size}
              success="메시지를 입력해 주세요"
              unit={align === "right" ? "원" : undefined}
            />
            <TextField
              align={align}
              disabled
              label="레이블"
              placeholder="내용을 입력하세요"
              size={size}
              unit={align === "right" ? "원" : undefined}
            />
            <TextField
              align={align}
              defaultValue="입력 값"
              label="레이블"
              readOnly
              size={size}
              unit={align === "right" ? "원" : undefined}
            />
          </div>
        )),
      )}
    </div>
  ),
};

// ---- 입력 + 셀렉트 조합형 (TextFieldSelect, Figma Text field+selecte) ----
// md 미만 너비에서는 셀렉트가 바텀시트, md 이상에서는 필드 전체 너비 드롭다운으로 열린다.

const countryCodes = [
  { value: "82", label: "+82" },
  { value: "1", label: "+1" },
  { value: "81", label: "+81" },
  { value: "86", label: "+86" },
];

const domains = [
  { value: "pulip.com", label: "pulip.com" },
  { value: "gmail.com", label: "gmail.com" },
  { value: "naver.com", label: "naver.com" },
  { value: "daum.net", label: "daum.net" },
];

// 아래에 목록이 펼쳐질 공간을 둔다.
const selectSpace = [
  (Story: () => React.JSX.Element) => (
    <div className="h-96 w-90">
      <Story />
    </div>
  ),
];

// 셀렉트가 앞(Figma Align=right): 국가번호 + 전화번호
export const WithSelectStart: Story = {
  decorators: selectSpace,
  render: (args) => (
    <TextFieldSelect
      hint={args.hint}
      label="전화번호"
      options={countryCodes}
      placeholder="내용을 입력하세요"
      selectLabel="국가번호"
      size={args.size}
    />
  ),
};

// 셀렉트가 뒤(Figma Align=left): 아이디 @ 도메인
export const WithSelectEnd: Story = {
  decorators: selectSpace,
  render: (args) => (
    <TextFieldSelect
      hint={args.hint}
      label="이메일"
      options={domains}
      placeholder="아이디"
      selectLabel="도메인"
      selectPosition="end"
      separator="@"
      size={args.size}
    />
  ),
};

function ControlledSelectField(): React.JSX.Element {
  const [id, setId] = useState("");
  const [domain, setDomain] = useState("");
  return (
    <div className="flex flex-col gap-4">
      <TextFieldSelect
        label="이메일"
        onChange={(event) => {
          setId(event.target.value);
        }}
        onSelectChange={setDomain}
        options={domains}
        placeholder="아이디"
        selectLabel="도메인"
        selectPosition="end"
        selectValue={domain}
        separator="@"
        value={id}
      />
      <p className="text-body-small text-text-subtle">
        값: {id || "(없음)"} @ {domain || "(없음)"}
      </p>
    </div>
  );
}

// 제어 컴포넌트: 입력값과 선택값을 각각 바깥 상태로 관리한다.
export const WithSelectControlled: Story = {
  decorators: selectSpace,
  render: () => <ControlledSelectField />,
};

// Figma의 Align x Size x State 매트릭스(text_field__selecte)와 비교하기 위한 전체 보기.
// focused는 입력창을 직접 클릭해서 확인한다.
export const WithSelectMatrix: Story = {
  decorators: [],
  render: () => (
    <div className="flex flex-col gap-8">
      {(["start", "end"] as const).map((position) =>
        sizes.map((size) => {
          const common = {
            label: "레이블",
            size,
            selectPosition: position,
            options: position === "end" ? domains : countryCodes,
            selectLabel: position === "end" ? "도메인" : "국가번호",
            separator: position === "end" ? "@" : undefined,
            placeholder: position === "end" ? "아이디" : "내용을 입력하세요",
          };
          const picked = position === "end" ? "pulip.com" : "82";
          return (
            <div
              className="grid grid-cols-[repeat(5,22.5rem)] gap-6"
              key={`${position}-${size}`}
            >
              <TextFieldSelect {...common} hint="입력시 필요한 정보를 입력해 주세요" />
              <TextFieldSelect
                {...common}
                defaultValue="입력 값"
                error="오류가 있는 경우 입력해주세요"
              />
              <TextFieldSelect
                {...common}
                defaultSelectValue={picked}
                defaultValue="입력 값"
                success="메시지를 입력해 주세요"
              />
              <TextFieldSelect {...common} disabled />
              <TextFieldSelect
                {...common}
                defaultSelectValue={picked}
                defaultValue="입력 값"
                readOnly
              />
            </div>
          );
        }),
      )}
    </div>
  ),
};
