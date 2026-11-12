import type { Meta, StoryObj } from "@storybook/react";
import { useId } from "react";
import { Badge } from "./badge";
import { Checkbox } from "./checkbox";
import { List, ListItem } from "./list";
import { Toggle } from "./toggle";
import { avatar } from "./story-parts";

// Figma PDS_v2 List item 샘플(11418:35407)을 기존 컴포넌트 조합으로 옮긴 스토리. 컴포넌트가 아니라 사용 예시다.
// 상단 status bar, top app bar(검색창), 탭은 아직 컴포넌트가 없어 본문만 옮겼다. 화면 폭은 390px이다.
// Figma 카드 1의 radius 24는 토큰이 없어 가장 가까운 rounded-max(16)를 쓴다.
const meta: Meta = {
  title: "Samples/List",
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

const pageTitle = "text-heading-medium font-semibold text-text-basic";

const insurance = [
  { title: "삼성생명 더플러스 종신보험", subtext: "최대 14만원 받기" },
  { title: "삼성생명 정기보험", subtext: "보조텍스트" },
  { title: "삼성생명 대출안심보험", subtext: "보조텍스트" },
  { title: "롯데 체크카드" },
];

// Figma 11418:35410: 제목 + 화살표 목록(large, 간격 32)
export const ArrowList: Story = {
  render: () => (
    <div className="flex flex-col gap-10 px-5 pt-6">
      <h2 className={pageTitle}>타이틀</h2>
      <List className="gap-8">
        {insurance.map((item) => (
          <ListItem
            href="#product"
            image={avatar}
            key={item.title}
            subtext={item.subtext}
            title={item.title}
          />
        ))}
      </List>
    </div>
  ),
};

// Figma 11418:35471: 제목만 있는 목록(간격 24) + 마지막 배지
export const BadgeList: Story = {
  render: () => (
    <div className="flex flex-col gap-6 px-5 pt-6">
      <h2 className={pageTitle}>타이틀</h2>
      <List className="gap-6">
        {[
          "하루 12시간 국내주식 매매 가능",
          "보수인하 기념 순매수 이벤트",
          "이달의 혜택 놓치지 마세요",
          "리스트 타이틀",
        ].map((title) => (
          <ListItem href="#event" image={avatar} key={title} title={title} />
        ))}
        <ListItem
          image={avatar}
          title="리스트 타이틀"
          trailing={<Badge color="info">오픈예정</Badge>}
        />
      </List>
    </div>
  ),
};

// Figma 11418:35445: 카드 안 목록. 카드 1은 화살표 목록, 카드 2는 스위치, 카드 3은 제목 + 화살표 목록(small)
export const CardList: Story = {
  render: () => (
    <div className="flex flex-col gap-6 px-4 pt-6">
      <div className="rounded-max border border-border-neutral-light p-6">
        <List className="gap-8">
          {[...insurance, { title: "롯데 체크카드", subtext: undefined }].map(
            (item, index) => (
              <ListItem
                href="#product"
                image={avatar}
                // Figma 카드 1은 "롯데 체크카드"가 두 번 있어 순서로 key를 준다.
                // eslint-disable-next-line react/no-array-index-key -- 같은 제목이 있는 고정 예시 목록
                key={index}
                subtext={item.subtext}
                title={item.title}
              />
            ),
          )}
        </List>
      </div>
      <section className="flex flex-col gap-6 rounded-max border border-border-neutral-light bg-surface-elevated-02 p-5">
        <h3 className="text-heading-small font-semibold text-text-basic">
          타이틀
        </h3>
        <List className="gap-3">
          {["notice", "marketing"].map((key) => (
            <ListItem
              controlId={`card-switch-${key}`}
              image={avatar}
              key={key}
              size="small"
              title="리스트 타이틀"
              trailing={
                <Toggle
                  aria-labelledby={`card-switch-${key}-title`}
                  id={`card-switch-${key}`}
                  size="small"
                />
              }
            />
          ))}
        </List>
      </section>
      <section className="flex flex-col gap-4 rounded-max border border-border-neutral-light bg-surface-elevated-02 p-5">
        <h3 className="text-heading-small font-semibold text-text-basic">
          타이틀
        </h3>
        <List className="gap-3">
          {["주식", "젤리 투자", "송금 송금내역"].map((title) => (
            <ListItem
              href="#menu"
              image={avatar}
              key={title}
              size="small"
              title={title}
            />
          ))}
        </List>
      </section>
    </div>
  ),
};

// Figma 11418:37004의 항목. 첫 항목만 꺼진 상태로 시작한다(비제어).
const cards = [
  { title: "카드선택 안함", subtext: "보조 텍스트가 있으면 간격 12" },
  { title: "삼성카드 (최대 5,900원)", subtext: "보조텍스트" },
  { title: "네이버 현대카드 (최대 11,900원)", subtext: "보조텍스트" },
  { title: "BC카드 (최대 5,950원)" },
];

function CheckList({
  image,
  subtext,
}: {
  image?: boolean;
  subtext?: boolean;
}): React.JSX.Element {
  const baseId = useId();
  return (
    // 보조 문구가 있으면 아이템 위아래 여백 없이 간격 20, 없으면 위아래 8 + 간격 12(Figma 값).
    <List className={subtext ? "gap-5" : "gap-3"}>
      {cards.map((card, index) => {
        const id = `${baseId}-${index}`;
        return (
          <ListItem
            className={subtext ? undefined : "py-2"}
            controlId={id}
            image={image ? avatar : undefined}
            key={card.title}
            size="medium"
            subtext={subtext ? card.subtext : undefined}
            title={card.title}
            trailing={
              <Checkbox
                aria-labelledby={`${id}-title`}
                defaultChecked={index !== 0}
                id={id}
                size="medium"
                variant="check"
              />
            }
          />
        );
      })}
    </List>
  );
}

// Figma 11418:37004: 체크 목록 3종(이미지 없음 / 이미지 32 / 이미지 + 보조 문구)
export const CheckLists: Story = {
  render: () => (
    <div className="flex flex-col gap-6 px-4 pt-6">
      <CheckList />
      <CheckList image />
      <CheckList image subtext />
    </div>
  ),
};

// Figma Badge 샘플(11389:87323): 제목 줄 오른쪽 끝에 알림 배지(숫자 +99, N), 아이템 위아래 16
// Figma는 18px 제목에도 이미지 32를 쓰지만 ListItem large는 이미지 40이다.
export const AlertBadgeList: Story = {
  render: () => (
    <List className="px-5">
      <ListItem
        className="py-4"
        href="#notice"
        image={avatar}
        size="medium"
        title={
          <span className="flex items-center gap-1">
            <span className="flex-1">리스트 타이틀</span>
            <Badge count={120} label="읽지 않은 알림 120개" type="count" />
          </span>
        }
      />
      <ListItem
        className="py-4"
        href="#message"
        image={avatar}
        title={
          <span className="flex items-center gap-1">
            <span className="flex-1">리스트 타이틀</span>
            <Badge label="새 메시지" type="status" />
          </span>
        }
      />
    </List>
  ),
};

// Figma Badge 샘플(11389:87351): 제목 바로 옆에 라벨 배지 2개(간격 8)
export const LabelBadgeList: Story = {
  render: () => (
    <List className="px-5">
      <ListItem
        className="py-4"
        href="#product"
        image={avatar}
        size="medium"
        title={
          <span className="flex items-center gap-2">
            List-title
            <Badge type="solid">인기</Badge>
            <Badge color="point" type="solid">
              신규
            </Badge>
          </span>
        }
      />
    </List>
  ),
};
