import { useEffect, useRef, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { Button } from "./button";
import { Select } from "./select";
import { TextField } from "./text-field";
import { TextFieldMulti } from "./text-field-multi";
import { TextFieldSelect } from "./text-field-select";

// Figma PDS_v2 Text field 샘플(11359:90055)을 기존 컴포넌트 조합으로 옮긴 스토리. 컴포넌트가 아니라 사용 예시다.
// 숫자 쉼표, 비밀번호 보기 같은 동작은 쓰는 쪽(여기서는 스토리)이 처리한다.
const meta: Meta = {
  title: "Samples/TextField",
  decorators: [
    (Story) => (
      <div className="w-87.5">
        <Story />
      </div>
    ),
  ],
};

export default meta;

type Story = StoryObj;

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description: string[];
  children: React.ReactNode;
}): React.JSX.Element {
  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-1 rounded-medium bg-surface-neutral-subtler p-5">
        <h2 className="text-heading-xsmall font-semibold text-text-basic">{title}</h2>
        {description.map((line) => (
          <p className="text-body-small text-text-subtle" key={line}>
            {line}
          </p>
        ))}
      </div>
      {children}
    </section>
  );
}

// ---- 숫자 정보 ----

const formatNumber = (text: string): string => {
  const digits = text.replace(/\D/g, "");
  return digits ? Number(digits).toLocaleString("ko-KR") : "";
};

function NumericSample(): React.JSX.Element {
  const [amount, setAmount] = useState("9,000,000");
  return (
    <Section
      description={[
        "정의: 숫자만 입력 가능한 필드.",
        "용도: 전화번호, 금액, 나이, 수치 등.",
        "특징: 모바일에서 숫자 키패드가 자동 활성화됨.",
      ]}
      title="숫자 입력 필드 (Numeric Field)"
    >
      <TextFieldMulti defaultValue={["1234", "5678", "9012", "3456"]} label="카드번호" segments={[4, 4, 4, 4]} />
      <TextFieldMulti
        defaultValue={["1234", "5678", "9012", "3456"]}
        label="카드번호"
        maskedSegments={[2, 3]}
        segments={[4, 4, 4, 4]}
      />
      <TextFieldMulti
        defaultValue={["09", "28"]}
        label="카드 유효기간"
        placeholder={["MM", "YY"]}
        segments={[2, 2]}
        separator="/"
      />
      <TextField align="right" defaultValue="345,000" inputMode="numeric" label="사용 포인트" unit="원" />
      <TextField
        align="right"
        inputMode="numeric"
        label="입금 금액 입력"
        onChange={(event) => {
          setAmount(formatNumber(event.target.value));
        }}
        unit="원"
        value={amount}
      />
    </Section>
  );
}

export const Numeric: Story = { render: () => <NumericSample /> };

// ---- 이메일 ----

const combinedDomains = [
  { value: "pulip.com", label: "pulip.com" },
  { value: "gmail.com", label: "gmail.com" },
  { value: "naver.com", label: "naver.com" },
  { value: "custom", label: "직접입력" },
];

const splitDomains = [
  ...["naver.com", "gmail.com", "daum.net", "hanmail.net", "kakao.com", "nate.com"].map((value) => ({
    value,
    label: value,
  })),
  { value: "custom", label: "직접입력" },
];

function EmailSample(): React.JSX.Element {
  const [domain, setDomain] = useState("");
  const [splitDomain, setSplitDomain] = useState("");
  // "직접입력"을 고르면 셀렉트가 사라지므로 새 입력란으로 포커스를 옮긴다.
  const customRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (splitDomain === "custom") customRef.current?.focus();
  }, [splitDomain]);
  return (
    <Section
      description={[
        "정의: 이메일 주소 형식을 입력받는 필드.",
        "용도: 로그인, 회원가입 등.",
        "특징: 형식 유효성 검사(validation) 필수.",
      ]}
      title="이메일 입력 필드 (Email Field)"
    >
      {/* "@"를 입력하면 많이 쓰는 도메인이 아래에 열린다. 목록에 없는 도메인은 그대로 입력한다. */}
      <TextField
        emailDomains
        hint="@를 입력하면 도메인을 고를 수 있어요"
        label="이메일"
        placeholder="이메일을 입력하세요"
        type="email"
      />
      {/* 아이디, @, 도메인 셀렉트가 따로 있는 형태. "직접입력"을 고르면 셀렉트 자리가 입력란으로 바뀐다. */}
      <div className="flex items-end gap-2">
        <TextField className="min-w-0 flex-1" label="이메일" placeholder="아이디" />
        <span aria-hidden="true" className="flex h-14 shrink-0 items-center text-label-large text-text-basic">
          @
        </span>
        {splitDomain === "custom" ? (
          <TextField
            action={
              <Button
                onClick={() => {
                  setSplitDomain("");
                }}
                size="xsmall"
                variant="tertiary"
              >
                목록
              </Button>
            }
            aria-label="도메인 직접 입력"
            className="min-w-0 flex-1"
            placeholder="직접 입력"
            ref={customRef}
          />
        ) : (
          <Select
            aria-label="도메인"
            className="min-w-0 flex-1"
            onChange={setSplitDomain}
            options={splitDomains}
            placeholder="선택"
            value={splitDomain}
          />
        )}
      </div>
      <div className="flex flex-col gap-2">
        <TextFieldSelect
          label="이메일"
          onSelectChange={setDomain}
          options={combinedDomains}
          placeholder="아이디"
          selectLabel="도메인"
          selectPlaceholder="선택"
          selectPosition="end"
          selectValue={domain}
          separator="@"
        />
        {/* Figma에 "직접입력" 다음 화면이 없어, 고르면 도메인 입력란을 아래에 연다. */}
        {domain === "custom" ? <TextField aria-label="도메인 직접 입력" placeholder="도메인을 입력하세요" /> : null}
      </div>
      <TextField label="이메일" layout="row" placeholder="goddms89@pulip.com" secureIcon type="email" />
    </Section>
  );
}

export const Email: Story = {
  decorators: [
    (Story) => (
      <div className="min-h-160">
        <Story />
      </div>
    ),
  ],
  render: () => <EmailSample />,
};

// ---- 전화번호 ----

const carriers = [
  { value: "skt", label: "SKT" },
  { value: "kt", label: "KT" },
  { value: "lgu", label: "LG U+" },
  { value: "skt-mvno", label: "SKT 알뜰폰" },
  { value: "kt-mvno", label: "KT 알뜰폰" },
  { value: "lgu-mvno", label: "LG U+ 알뜰폰" },
];

function PhoneSample(): React.JSX.Element {
  return (
    <Section
      description={[
        "정의: 전화번호 형식의 숫자 입력 필드.",
        "용도: 연락처 입력.",
        "특징: 자동 하이픈 삽입, 국가 코드 선택 기능 포함 가능.",
      ]}
      title="전화번호 입력 필드 (Phone Number Field)"
    >
      <TextFieldSelect
        hint="(-)를 제외한 숫자만 입력해주세요."
        inputMode="numeric"
        label="휴대전화"
        options={carriers}
        placeholder="내용을 입력하세요"
        selectLabel="통신사"
        selectPlaceholder="통신사"
      />
      <div className="flex flex-col gap-2">
        <TextFieldSelect
          defaultSelectValue="skt-mvno"
          defaultValue="010 9398 6574"
          inputMode="numeric"
          label="휴대전화"
          options={carriers}
          selectLabel="통신사"
        />
        <Button className="w-full" size="medium" variant="secondary">
          인증요청
        </Button>
      </div>
      <div className="flex items-end gap-2">
        <TextFieldSelect
          className="min-w-0 flex-1"
          defaultSelectValue="skt-mvno"
          defaultValue="010 9398 6574"
          inputMode="numeric"
          label="휴대전화"
          options={carriers}
          selectLabel="통신사"
        />
        <Button disabled size="large" variant="secondary">
          인증
        </Button>
      </div>
    </Section>
  );
}

export const Phone: Story = {
  decorators: [
    (Story) => (
      <div className="min-h-160">
        <Story />
      </div>
    ),
  ],
  render: () => <PhoneSample />,
};

// ---- 비밀번호 ----

// Figma eye 20px. 눈 감은 아이콘은 Figma에 없어 같은 아이콘에 aria-pressed로 상태를 알린다.
function EyeIcon(): React.JSX.Element {
  return (
    <svg aria-hidden="true" className="size-5 text-icon-gray" fill="none" viewBox="0 0 20 20">
      <path
        clipRule="evenodd"
        d="M3.03024 10.0702C3.36341 9.02359 4.23751 8.02638 5.49721 7.28215C6.75013 6.54193 8.33557 6.0835 9.99875 6.0835C13.3566 6.0835 16.1478 7.93278 16.9638 10.1008C16.9658 10.106 16.9662 10.1094 16.9662 10.1107L16.9662 10.1109C16.5136 11.5389 14.5274 13.9168 9.99875 13.9168C5.52343 13.9168 3.50394 11.3369 3.02963 10.0725L3.03024 10.0702ZM9.99875 4.75016C8.09887 4.75016 6.27895 5.27166 4.819 6.13419C3.36584 6.99272 2.21959 8.22112 1.75972 9.66581C1.67142 9.94324 1.67214 10.2484 1.77884 10.5344C2.43357 12.2886 4.93039 15.2502 9.99875 15.2502C15.0469 15.2502 17.592 12.5522 18.2377 10.5122C18.3313 10.2166 18.3155 9.9069 18.2117 9.63105C17.1529 6.81836 13.765 4.75016 9.99875 4.75016ZM8.16602 10.0002C8.16602 8.98764 8.98683 8.16683 9.99935 8.16683C11.0119 8.16683 11.8327 8.98764 11.8327 10.0002C11.8327 11.0127 11.0119 11.8335 9.99935 11.8335C8.98683 11.8335 8.16602 11.0127 8.16602 10.0002ZM9.99935 6.8335C8.25045 6.8335 6.83268 8.25126 6.83268 10.0002C6.83268 11.7491 8.25045 13.1668 9.99935 13.1668C11.7483 13.1668 13.166 11.7491 13.166 10.0002C13.166 8.25126 11.7483 6.8335 9.99935 6.8335Z"
        fill="currentColor"
        fillRule="evenodd"
      />
    </svg>
  );
}

function PasswordSample(): React.JSX.Element {
  const [visible, setVisible] = useState(false);
  return (
    <Section
      description={[
        "정의: 입력한 값이 가려지는 보안용 텍스트 필드.",
        "용도: 비밀번호, PIN 번호 등.",
        "특징: 입력 내용은 점(dot)이나 별표(*)로 표시됨.",
      ]}
      title="비밀번호 필드 (Password Field)"
    >
      <TextField
        autoComplete="new-password"
        hint="입력시 필요한 정보를 입력해 주세요"
        label="비밀번호"
        type="password"
      />
      <TextField
        action={
          <button
            aria-label="비밀번호 보기"
            aria-pressed={visible}
            className="flex shrink-0 cursor-pointer"
            onClick={() => {
              setVisible((value) => !value);
            }}
            type="button"
          >
            <EyeIcon />
          </button>
        }
        autoComplete="current-password"
        defaultValue="pulip12345"
        label="비밀번호"
        type={visible ? "text" : "password"}
      />
    </Section>
  );
}

export const Password: Story = { render: () => <PasswordSample /> };

// ---- 주소 ----

function AddressSample(): React.JSX.Element {
  const [address, setAddress] = useState({ zip: "", road: "" });
  // 실제 서비스는 우편번호 검색 창을 연다. 여기서는 예시 주소를 채운다.
  const search = (): void => {
    setAddress({ zip: "06044", road: "서울특별시 강남구 학동로11길 7(논현동)" });
  };
  return (
    <Section description={["우편번호 검색으로 주소를 채우고, 나머지 주소만 직접 입력한다."]} title="주소">
      <div className="flex flex-col gap-2">
        <div className="flex items-end gap-2">
          <TextField
            className="min-w-0 flex-1"
            label="주소"
            onChange={(event) => {
              setAddress({ ...address, zip: event.target.value });
            }}
            placeholder="우편번호를 검색해주세요."
            readOnly={Boolean(address.zip)}
            value={address.zip}
          />
          <Button onClick={search} size="large" variant="secondary">
            우편번호
          </Button>
        </div>
        <TextField
          aria-label="주소 정보"
          onChange={(event) => {
            setAddress({ ...address, road: event.target.value });
          }}
          placeholder="주소 정보"
          readOnly={Boolean(address.road)}
          value={address.road}
        />
        <TextField aria-label="나머지 주소" placeholder="나머지 주소를 입력해주세요." />
      </div>
      <TextField
        action={
          <Button size="small" variant="tertiary">
            검색
          </Button>
        }
        label="주소"
        layout="full"
        placeholder="우편번호를 검색해주세요."
      />
    </Section>
  );
}

export const Address: Story = { render: () => <AddressSample /> };

// ---- 화면 예시: row, full ----

export const RowScreen: Story = {
  render: () => (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h2 className="text-heading-small font-semibold text-text-basic">기본 정보</h2>
        <TextField label="이름" layout="row" placeholder="이름을 입력해주세요." />
        <TextField inputMode="tel" label="전화번호" layout="row" placeholder="전화번호를 입력해주세요." />
        <TextField inputMode="numeric" label="생년월일" layout="row" placeholder="생년월일을 입력해주세요." />
      </div>
      <hr className="border-dashed border-border-neutral-light" />
      <div className="flex flex-col gap-2">
        <h2 className="text-heading-small font-semibold text-text-basic">전세&월세정보</h2>
        <TextField
          align="right"
          inputMode="numeric"
          label="대출금액"
          layout="row"
          placeholder="금액 입력"
          secureIcon
          unit="원"
        />
        <TextField
          align="right"
          inputMode="decimal"
          label="금리"
          layout="row"
          placeholder="금리 입력"
          secureIcon
          unit="%"
        />
        <TextField
          align="right"
          inputMode="numeric"
          label="보증금 대출"
          layout="row"
          placeholder="금액 입력"
          secureIcon
          unit="원"
        />
      </div>
    </div>
  ),
};

export const FullScreen: Story = {
  render: () => (
    <div className="flex flex-col gap-6">
      <TextField inputMode="numeric" label="인증번호" layout="full" placeholder="인증번호를 입력해주세요." />
      <TextField inputMode="tel" label="전화번호" layout="full" placeholder="전화번호를 입력해주세요." />
      <TextField label="이름" layout="full" placeholder="이름을 입력해주세요." />
      <TextField appearance="fill" label="이름" layout="full" placeholder="이름을 입력해주세요." />
      <TextField appearance="fill" defaultValue="홍길동" label="이름" layout="full" />
      <TextField appearance="fill" defaultValue="홍길동" label="이름" layout="full" readOnly />
    </div>
  ),
};
