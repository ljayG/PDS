import type { Meta, StoryObj } from "@storybook/react";
import { arrowRight } from "@acme/icons";
import { Badge } from "./badge";
import { Button } from "./button";
import { ButtonText } from "./button-text";
import { Card } from "./card";
import { DataCell, DataCellList } from "./data-cell";
import { Icon } from "./icon";
import { List, ListItem } from "./list";
import { avatar } from "./story-parts";

// Figma PDS_v2 Card 샘플(11431:48838)을 기존 컴포넌트 조합으로 옮긴 스토리. 컴포넌트가 아니라 사용 예시다.
// 390 폭 모바일 페이지 4장이고, 화면 여백 20이라 카드 폭은 350이다. status bar, top app bar는 빼고 본문만 옮겼다.
// Figma 샘플 카드는 card_container 인스턴스가 아니라 직접 그린 프레임이다. 제목 크기와 배치가 샘플마다 달라
// Card의 title(18) 대신 children에 쓴 곳이 있다. 글자 색은 Figma가 검정 고정이라 text-basic으로 바꿨다.
// 글자 크기 토큰은 Figma 이름과 한 단계 어긋난다(Figma heading/medium 20 = text-heading-small, heading/small 18 = text-heading-xsmall).
const meta: Meta = {
  title: "Samples/Card",
  decorators: [
    (Story) => (
      <div className="w-97.5 px-5 py-4">
        <Story />
      </div>
    ),
  ],
};

export default meta;

type Story = StoryObj;

// 내용 자리(Figma layout-blocks/1x1, 높이 80).
const block = (
  <span
    aria-hidden="true"
    className="block h-20 border border-dashed border-border-neutral-light bg-surface-neutral-subtler"
  />
);

const more = (
  <ButtonText rightIcon={<Icon icon={arrowRight} />} size="small">
    더보기
  </ButtonText>
);

// 작은 글(13) + 제목(18), 사이 4. 가로 스크롤 카드와 3열 카드에서 쓴다.
function Heading({ title }: { title: React.ReactNode }): React.JSX.Element {
  return (
    <div className="flex flex-col gap-1">
      <p className="text-body-xsmall text-text-basic">적립식 약정시</p>
      <h3 className="text-heading-xsmall font-semibold text-text-basic">{title}</h3>
    </div>
  );
}

// 작은 글(13), 제목(20), 내용 자리, DataCell이 16 간격으로 쌓인다.
function AssetCard({ title, className }: { title: string; className?: string }): React.JSX.Element {
  return (
    <Card className={className} size="large">
      <div className="flex flex-col gap-4">
        <p className="text-body-xsmall text-text-basic">마이</p>
        <h3 className="text-heading-small font-semibold text-text-basic">{title}</h3>
        {block}
        <DataCellList className="gap-2">
          <DataCell label="내역" value="2014.01.16" />
          <DataCell label="잔고" value="217원" />
        </DataCellList>
      </div>
    </Card>
  );
}

function LinkList(): React.JSX.Element {
  return (
    <List className="gap-3">
      <ListItem href="#item" image={avatar} size="small" title="리스트 타이틀" />
      <ListItem href="#item" image={avatar} size="small" title="리스트 타이틀" />
      <ListItem href="#item" image={avatar} size="small" title="리스트 타이틀" />
    </List>
  );
}

// 1. xlarge(32): 가운데 정렬 제목 다음에 이미지(180). 제목과 이미지 사이 24.
export const Banner: Story = {
  render: () => (
    <Card size="xlarge">
      <div className="flex flex-col items-center gap-6">
        <div className="flex flex-col items-center gap-2 text-center font-semibold">
          <p className="text-body-xsmall text-text-primary">배너영역</p>
          <h3 className="text-heading-small text-text-basic">
            NEW 스페셜 빙고가 있어요!
            <br />
            달성하고 젤리 5개 즉시 받아요!
          </h3>
        </div>
        <span aria-hidden="true" className="block h-45 w-full bg-surface-neutral-subtler" />
      </div>
    </Card>
  ),
};

// 2. large(24): 자산(DataCell), 보험 상품(목록 + 배지), 가로 스크롤(289 두 장). 카드 사이 16.
export const Large: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <AssetCard title="총 자산" />
      <Card size="large">
        <div className="flex flex-col gap-4">
          <h3 className="text-heading-small font-semibold text-text-basic">보험 상품</h3>
          <List className="gap-6">
            <ListItem image={avatar} size="medium" title="리스트 타이틀" trailing={<Badge>신규</Badge>} />
            <ListItem image={avatar} size="medium" title="리스트 타이틀" trailing={<Badge>신규</Badge>} />
            <ListItem
              image={avatar}
              size="medium"
              title="리스트 타이틀"
              trailing={<Badge color="point">인기</Badge>}
            />
          </List>
        </div>
      </Card>
      <div className="flex gap-4 overflow-x-auto">
        <AssetCard className="w-72.25 shrink-0" title="총 자산" />
        <AssetCard className="w-72.25 shrink-0" title="수입 지출" />
      </div>
    </div>
  ),
};

// 3. medium(20): 제목(18) + 더보기 + 이동 목록, 가로 스크롤(289 두 장), 2열(gap 16). 카드 사이 24.
export const Medium: Story = {
  render: () => (
    <div className="flex flex-col gap-6">
      <Card action={more} title="총 자산">
        <LinkList />
      </Card>
      <div className="flex gap-4 overflow-x-auto">
        {[1, 2].map((key) => (
          <Card className="w-72.25 shrink-0" key={key}>
            <div className="flex flex-col gap-4">
              <Heading title="차곡차곡 주식모으기" />
              {block}
            </div>
          </Card>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-4">
        {["총 자산", "수입 지출"].map((title) => (
          <Card key={title}>
            <div className="flex flex-col gap-4">
              <h3 className="text-body-medium font-semibold text-text-basic">{title}</h3>
              {block}
            </div>
          </Card>
        ))}
      </div>
    </div>
  ),
};

// 4. small(16): 제목 + 더보기 + 이동 목록, 한 줄 카드 3장(gap 12), 3열 가로 스크롤(167, gap 8). 카드 사이 24.
// Figma 3열 카드는 배경이 surface-neutral-subtler(회색)지만 Card에 배경 옵션이 없어 흰 배경이다.
export const Small: Story = {
  render: () => (
    <div className="flex flex-col gap-6">
      <Card action={more} size="small" title="총 자산">
        <LinkList />
      </Card>
      <div className="flex flex-col gap-3">
        <Card size="small">
          <List>
            <ListItem
              size="medium"
              title="리스트 타이틀"
              trailing={
                <Button size="xsmall" variant="tertiary">
                  버튼
                </Button>
              }
            />
          </List>
        </Card>
        {[1, 2].map((key) => (
          <Card key={key} size="small">
            <List>
              <ListItem
                image={avatar}
                title="리스트 타이틀"
                trailing={
                  <Button size="small" variant="tertiary">
                    버튼
                  </Button>
                }
              />
            </List>
          </Card>
        ))}
      </div>
      <div className="flex gap-2 overflow-x-auto">
        {[1, 2, 3].map((key) => (
          <Card className="w-41.75 shrink-0" key={key} size="small">
            <div className="flex flex-col gap-4">
              <Heading
                title={
                  <>
                    차곡차곡
                    <br />
                    주식모으기
                  </>
                }
              />
              {block}
            </div>
          </Card>
        ))}
      </div>
    </div>
  ),
};
