import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { Button } from "./button";
import { Spinner } from "./spinner";
import type { SpinnerSize } from "./spinner";
import { TextField } from "./text-field";

const sizes: SpinnerSize[] = [16, 20, 24, 32, 40, 48];

const meta: Meta<typeof Spinner> = {
  title: "Feedback/Spinner",
  component: Spinner,
  args: { size: 48, label: "로딩 중" },
  argTypes: { size: { control: { type: "radio" }, options: sizes } },
};

export default meta;

type Story = StoryObj<typeof Spinner>;

export const Default: Story = {};

// Figma size-test: 크기 6단계(간격 24, 위 정렬).
export const Sizes: Story = {
  render: () => (
    <div className="flex items-start gap-6">
      {sizes.map((size) => (
        <Spinner key={size} size={size} />
      ))}
    </div>
  ),
};

// Figma 샘플 "페이지 내부에 위치가 잡혀 있는 경우": 48px 아래 안내 문구 2줄(18px SemiBold, 간격 24).
// 문구가 화면에 보이므로 Spinner의 label과 겹치지 않게 문구를 상태 영역 밖에 둔다.
export const WithMessage: Story = {
  render: () => (
    <div className="flex w-97.5 flex-col items-center gap-6 px-5 pt-20">
      <Spinner label="정보를 확인하는 중" />
      <p className="text-center text-heading-xsmall font-semibold text-text-basic">
        정보를 확인하고 있습니다.
        <br />
        잠시만 기다려 주세요
      </p>
    </div>
  ),
};

// Figma 샘플 "컴포넌트 내부 로딩"(11389:80908): 세로로 간격 24.
// TextField는 박스 오른쪽 끝(action)에 20px, 입력 글자와 8 간격. 필드는 기본 모양이고 안내 문구는 없다.
// 글자를 입력하면(값이 있으면) 확인 중으로 보고 스피너를 보여준다.
// Button은 비활성 모양으로 글자 뒤(rightIcon)에 20px, 간격 4. Figma도 비활성 버튼 위의 기본 색 스피너라 흰색 변형은 만들지 않았다.
export const InComponent: Story = {
  render: function Render() {
    const [value, setValue] = useState("");
    return (
      <div className="flex w-87.5 flex-col items-start gap-6">
        <TextField
          action={value ? <Spinner label="인증번호 확인 중" size={20} /> : undefined}
          className="w-full"
          label="인증번호"
          onChange={(event) => {
            setValue(event.target.value);
          }}
          placeholder="내용을 입력하세요"
          value={value}
        />
        <Button disabled rightIcon={<Spinner label="처리 중" size={20} />}>
          버튼
        </Button>
      </div>
    );
  },
};

// Figma 샘플 "리스트에서 사용되는 경우": 행 오른쪽 끝 24px.
export const InList: Story = {
  render: () => (
    <ul className="flex w-87.5 flex-col gap-6">
      {["기기 설정 확인 중", "연결 상태 양호한지 확인 중", "테스트 알림 전송 시도 중"].map((text) => (
        <li className="flex items-center justify-between text-body-medium text-text-basic" key={text}>
          {text}
          <Spinner label={text} size={24} />
        </li>
      ))}
    </ul>
  ),
};
