import type { Meta, StoryObj } from "@storybook/react";
import { Badge } from "./badge";
import { ButtonText } from "./button-text";
import { Card } from "./card";
import type { CardSize } from "./card";
import { DataCell, DataCellList } from "./data-cell";

const sizes: CardSize[] = ["xsmall", "small", "medium", "large", "xlarge"];

const meta: Meta<typeof Card> = {
  title: "Data Display/Card",
  component: Card,
};

export default meta;

type Story = StoryObj<typeof Card>;

// 스토리용 이미지 자리(Figma image/dummy).
const image = <span className="block h-40 bg-surface-neutral-subtler" />;

// 모든 슬롯: 이미지, top(배지), 제목 + action, 설명, 본문, footer
export const AllSlots: Story = {
  render: () => (
    <Card
      action={
        <ButtonText size="small" variant="secondary">
          더보기
        </ButtonText>
      }
      className="w-87.5"
      description="매달 정해진 날에 자동으로 모으고, 만기에는 우대 금리를 더해 드립니다. 중도 해지 시 기본 금리가 적용됩니다."
      footer={<ButtonText size="small">가입하기</ButtonText>}
      image={image}
      size="large"
      title="자유적금"
      top={<Badge>추천</Badge>}
    >
      <DataCellList className="gap-2">
        <DataCell
          label="기본 금리"
          labelSize="small"
          value="연 3.0%"
          valueSize="small-bold"
        />
        <DataCell
          label="최고 금리"
          labelSize="small"
          value="연 4.5%"
          valueColor="primary"
          valueSize="small-bold"
        />
      </DataCellList>
    </Card>
  ),
};

// 크기는 안쪽 여백만 다르다(12, 16, 20, 24, 32).
export const Sizes: Story = {
  render: () => (
    <div className="flex w-87.5 flex-col gap-4">
      {sizes.map((size) => (
        <Card
          description="안쪽 여백만 크기에 따라 달라집니다."
          key={size}
          size={size}
          title={size}
        />
      ))}
    </div>
  ),
};

// href: 카드 전체가 링크. onClick: 카드 위에 투명 버튼(이름은 제목). 안에 다른 버튼을 넣지 않는다.
export const Clickable: Story = {
  render: () => (
    <div className="grid w-87.5 grid-cols-2 gap-4">
      <Card
        description="상세로 이동합니다."
        href="#detail"
        size="small"
        title="링크 카드"
      />
      <Card
        description="버튼처럼 동작합니다."
        onClick={() => undefined}
        size="small"
        title="버튼 카드"
        top={<Badge color="info">신규</Badge>}
      />
    </div>
  ),
};
