import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { Badge } from "./badge";
import { Button } from "./button";
import { Checkbox } from "./checkbox";
import { List, ListItem } from "./list";
import type { ListItemSize } from "./list";
import { Toggle } from "./toggle";

const sizes: ListItemSize[] = ["large", "medium", "small"];

const meta: Meta<typeof ListItem> = {
  title: "List",
  component: ListItem,
};

export default meta;

type Story = StoryObj<typeof ListItem>;

// 스토리용 원형 이미지 자리(Figma image/dummy avatar).
const avatar = (
  <span className="block border border-border-neutral-light bg-surface-neutral-subtler" />
);

// Figma 크기별 오른쪽 컨트롤 크기: Button large는 small(40), 나머지는 xsmall(32). Checkbox small은 medium을 쓴다.
const buttonSize = {
  large: "small",
  medium: "xsmall",
  small: "xsmall",
} as const;
const checkboxSize = {
  large: "large",
  medium: "medium",
  small: "medium",
} as const;

// Figma Add 변형(none, link, button, badge, switch, check)을 크기별로 나란히 본다.
// Figma 변형처럼 스위치는 꺼짐, 체크는 켜짐으로 시작한다(비제어).
export const Variants: Story = {
  render: () => (
    <div className="flex gap-10">
      {sizes.map((size) => (
        <List className="w-75 gap-6" key={size}>
          <ListItem
            image={avatar}
            size={size}
            subtext="보조텍스트"
            title="리스트 타이틀"
          />
          <ListItem
            href="#detail"
            image={avatar}
            size={size}
            subtext="보조텍스트"
            title="링크 이동"
          />
          <ListItem
            image={avatar}
            size={size}
            subtext="보조텍스트"
            title="버튼"
            trailing={
              <Button size={buttonSize[size]} variant="tertiary">
                버튼
              </Button>
            }
          />
          <ListItem
            image={avatar}
            size={size}
            subtext="보조텍스트"
            title="배지"
            trailing={<Badge>Label</Badge>}
          />
          <ListItem
            controlId={`switch-${size}`}
            image={avatar}
            size={size}
            subtext="보조텍스트"
            title="스위치"
            trailing={
              <Toggle
                aria-labelledby={`switch-${size}-title`}
                id={`switch-${size}`}
                size={size}
              />
            }
          />
          <ListItem
            controlId={`check-${size}`}
            image={avatar}
            size={size}
            subtext="보조텍스트"
            title="체크"
            trailing={
              <Checkbox
                aria-labelledby={`check-${size}-title`}
                defaultChecked
                id={`check-${size}`}
                size={checkboxSize[size]}
                variant="check"
              />
            }
          />
        </List>
      ))}
    </div>
  ),
};

export const Divider: Story = {
  render: () => (
    <List className="w-87.5" divider>
      {["입출금 통장", "적금", "예금"].map((name) => (
        <ListItem
          href="#account"
          image={avatar}
          key={name}
          subtext="123-456-789012"
          title={name}
        />
      ))}
    </List>
  ),
};

// Figma 샘플(11418:35471): 제목만 있는 목록 + 배지, 간격 24px
export const BadgeSample: Story = {
  render: () => (
    <List className="w-87.5 gap-6">
      {["공지사항", "이벤트", "자주 묻는 질문"].map((name) => (
        <ListItem key={name} title={name} />
      ))}
      <ListItem
        title="마이데이터"
        trailing={<Badge color="information">오픈예정</Badge>}
      />
    </List>
  ),
};

// Figma 샘플(11418:37004): medium 체크 목록, 아이템 위아래 8px
export const CheckSample: Story = {
  render: function Render() {
    const items = ["전체 동의", "서비스 이용약관", "개인정보 수집 및 이용"];
    const [checked, setChecked] = useState<string[]>([]);
    return (
      <List className="w-90 gap-3">
        {items.map((item, index) => {
          const id = `agree-${index}`;
          const isOn = checked.some((value) => value === item);
          return (
            <ListItem
              className="py-2"
              controlId={id}
              key={item}
              size="medium"
              title={item}
              trailing={
                <Checkbox
                  aria-labelledby={`${id}-title`}
                  checked={isOn}
                  id={id}
                  onChange={() => {
                    setChecked((list) =>
                      isOn
                        ? list.filter((value) => value !== item)
                        : [...list, item],
                    );
                  }}
                  size="medium"
                  variant="check"
                />
              }
            />
          );
        })}
      </List>
    );
  },
};
