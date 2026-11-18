import type { Meta, StoryObj } from "@storybook/react";
import { Badge } from "./badge";
import { Button } from "./button";
import { Checkbox } from "./checkbox";
import { List, ListItem } from "./list";
import type { ListItemSize } from "./list";
import { Toggle } from "./toggle";
import { avatar } from "./story-parts";

const sizes: ListItemSize[] = ["large", "medium", "small"];

const meta: Meta<typeof ListItem> = {
  title: "Data Display/List",
  component: ListItem,
};

export default meta;

type Story = StoryObj<typeof ListItem>;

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
