import type { Meta, StoryObj } from "@storybook/react";
import { useId, useState } from "react";
import { ButtonText } from "./button-text";
import { DataCell, DataCellList } from "./data-cell";
import { avatar, CertifiedIcon } from "./story-parts";

// Figma PDS_v2 Data cell 샘플(11418:37376)을 기존 컴포넌트 조합으로 옮긴 스토리. 컴포넌트가 아니라 사용 예시다.
// 화면 폭은 390px, 좌우 여백 20px이다. Figma 카드 제목의 #000은 변수가 아니라 text-basic으로 썼다.
const meta: Meta = {
  title: "Samples/DataCell",
  decorators: [
    (Story) => (
      <div className="w-97.5">
        <Story />
      </div>
    ),
  ],
};

export default meta;

type Story = StoryObj;

const pageTitle = "text-heading-small font-semibold text-text-basic";
const groupDivider = "border-t border-border-neutral-light pt-4";

// Figma 11418:38397: 고객확인. 이미지 + 보조 문구 목록, 보조 문구 없는 목록(간격 24)
export const Summary: Story = {
  render: () => (
    <div className="flex flex-col gap-6 px-5 pt-6">
      <h2 className={pageTitle}>고객확인</h2>
      <DataCellList className="gap-6">
        {[
          { label: "온라인 결제", ratio: "63.4%" },
          { label: "쇼핑", ratio: "20.5%" },
          { label: "쇼핑", ratio: "20.5%" },
          { label: "쇼핑", ratio: "20.5%" },
          { label: "쇼핑", ratio: "20.5%" },
        ].map((item, index) => (
          <DataCell
            image={avatar}
            // eslint-disable-next-line react/no-array-index-key -- Figma 샘플에 같은 라벨("쇼핑")이 반복된다
            key={index}
            label={item.label}
            labelColor="basic"
            labelSize="large"
            labelSub={item.ratio}
            value="10,200원"
            valueSize="large-bold"
            valueSub="지난해 234,823원"
          />
        ))}
      </DataCellList>
      <DataCellList className="gap-6">
        {["온라인 결제", "쇼핑", "쇼핑"].map((label, index) => (
          <DataCell
            image={avatar}
            // eslint-disable-next-line react/no-array-index-key -- Figma 샘플에 같은 라벨("쇼핑")이 반복된다
            key={index}
            label={label}
            labelColor="basic"
            labelSize="large"
            value="10,200원"
            valueSize="large-bold"
          />
        ))}
      </DataCellList>
    </div>
  ),
};

const three = [0, 1, 2];

// Figma 11418:38413: 묶음 4개(간격 24), 둘째 묶음부터 위 구분선 + 16
export const Groups: Story = {
  render: () => (
    <div className="flex flex-col gap-6 px-5 pt-6">
      <h2 className={pageTitle}>고객확인</h2>
      <DataCellList className="gap-5">
        {three.map((index) => (
          <DataCell
            image={avatar}
            key={index}
            label="Data label"
            labelIcon={index === 0 ? <CertifiedIcon /> : undefined}
            labelIconLabel={index === 0 ? "인증됨" : undefined}
            labelSize="large"
            labelSub="description"
            value="10,200원"
            valueSize="large-bold"
            valueSub="value-description"
          />
        ))}
      </DataCellList>
      <DataCellList className={`gap-4 ${groupDivider}`}>
        {three.map((index) => (
          <DataCell
            key={index}
            label="Data label"
            labelSub="description"
            value="10,200원"
            valueSize="medium-bold"
          />
        ))}
      </DataCellList>
      <DataCellList className={`gap-5 ${groupDivider}`}>
        {three.map((index) => (
          <DataCell
            image={avatar}
            key={index}
            label="Data label"
            value="10,200원"
            valueSize="large-bold"
          />
        ))}
      </DataCellList>
      <DataCellList className={`gap-4 ${groupDivider}`}>
        {three.map((index) => (
          <DataCell
            image={avatar}
            key={index}
            label="Data label"
            value="10,200원"
            valueSize="large-bold"
          />
        ))}
      </DataCellList>
    </div>
  ),
};

const account = [
  { label: "가입일", value: "2014.01.16" },
  { label: "현재잔액", value: "217원" },
  { label: "출금가능금액", value: "217원" },
  { label: "최종거래일", value: "2025.06.21" },
];

// Figma 11418:38434: 등록 완료. 가운데 제목, 구분선 아래 결과(강조 금액은 보라), 회색 카드(small, 간격 8)
export const Complete: Story = {
  render: () => (
    <div className="flex flex-col gap-6 px-5 pt-16">
      <h2 className={`${pageTitle} text-center`}>쿠폰을 등록했습니다.</h2>
      <DataCellList className={`gap-4 ${groupDivider}`}>
        <DataCell label="쿠폰명" value="유플러스닷컴 쇼핑쿠폰팩" />
        <DataCell label="번호" labelSize="large" value="10,200원" />
        <DataCell
          label="금액"
          labelSize="large"
          value="5,000원"
          valueColor="primary"
          valueSize="large-bold"
        />
      </DataCellList>
      <DataCellList className="gap-2 rounded-max border border-border-neutral-light bg-surface-neutral-subtler p-5">
        {account.map((item) => (
          <DataCell
            key={item.label}
            label={item.label}
            labelSize="small"
            value={item.value}
            valueSize="small-bold"
          />
        ))}
      </DataCellList>
    </div>
  ),
};

// Figma 11418:38450의 카드. 펼치면 회색 영역에 상세 셀과 "닫기"가 나온다. 접힌 상태는 셀 간격 16, 펼친 상태는 8.
function AccountCard({
  defaultExpanded = false,
}: {
  defaultExpanded?: boolean;
}): React.JSX.Element {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const detailId = useId();
  return (
    <section className="flex flex-col gap-4 rounded-max border border-border-neutral-light bg-surface-elevated-01 p-5">
      <h3 className={pageTitle}>대신밸류리츠_일반</h3>
      <DataCellList className={expanded ? "gap-2" : "gap-4"}>
        {account.map((item) => (
          <DataCell key={item.label} label={item.label} value={item.value} />
        ))}
      </DataCellList>
      <div className="flex flex-col items-center gap-2.5 rounded-small bg-surface-neutral-subtler px-4 py-3">
        <div className="w-full" hidden={!expanded} id={detailId}>
          <DataCellList className="gap-2">
            {account.map((item) => (
              <DataCell
                key={item.label}
                label={item.label}
                labelSize="small"
                value={item.value}
                valueSize="small"
              />
            ))}
          </DataCellList>
        </div>
        <ButtonText
          aria-controls={detailId}
          aria-expanded={expanded}
          onClick={() => {
            setExpanded((value) => !value);
          }}
          size="small"
          variant="secondary"
        >
          {expanded ? "닫기" : "자세히보기"}
        </ButtonText>
      </div>
    </section>
  );
}

// Figma 11418:38450: 카드 + 자세히보기(접힘) / 닫기(펼침)
export const ExpandableCard: Story = {
  render: () => (
    <div className="flex flex-col gap-6 px-5 pt-6">
      <AccountCard />
      <AccountCard defaultExpanded />
    </div>
  ),
};
