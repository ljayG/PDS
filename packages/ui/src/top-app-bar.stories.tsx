import type { Meta, StoryObj } from "@storybook/react";
import { bell, menu, type IconData } from "@acme/icons";
import { ButtonIcon } from "./button-icon";
import { ButtonText } from "./button-text";
import { Icon } from "./icon";
import { SearchBar } from "./search-bar";
import { TopAppBar } from "./top-app-bar";

const meta: Meta<typeof TopAppBar> = {
  title: "Navigation/TopAppBar",
  component: TopAppBar,
};

export default meta;

type Story = StoryObj<typeof TopAppBar>;

const noop = (): void => undefined;

// 오른쪽 아이콘 예시(알림, 전체 메뉴). Figma 샘플은 자리표시 아이콘(icon/blank)이라 예시 아이콘을 골랐다.
// Figma 슬롯은 3개지만 가이드가 최대 2개를 권고해 2개만 둔다. ButtonIcon 안이라 Icon에 size를 주지 않는다.
function ActionIcon({ icon, label }: { icon: IconData; label: string }): React.JSX.Element {
  return (
    <ButtonIcon aria-label={label} onClick={noop} size="large" variant="ghost">
      <Icon className="text-icon-gray" icon={icon} />
    </ButtonIcon>
  );
}

const twoActions = (
  <>
    <ActionIcon icon={bell} label="알림" />
    <ActionIcon icon={menu} label="전체 메뉴" />
  </>
);

// 로고 자산이 없어 Figma image/dummy(136x32, 회색 배경 + border-neutral 테두리)처럼 둔다.
// Figma 테두리는 0.267px(자리표시 이미지 축소 값)이라 1px로 둔다.
const logo = (
  <span
    aria-label="PDS"
    className="block h-8 w-34 rounded-xsmall border border-border-neutral bg-surface-neutral-subtler"
    role="img"
  />
);

// 화면 폭(390) 기준으로 보여 준다.
function Frame({ children }: { children: React.ReactNode }): React.JSX.Element {
  return <div className="w-97.5 border border-border-neutral-light">{children}</div>;
}

// Figma type 5개.
export const Types: Story = {
  render: () => (
    <div className="flex flex-col gap-6">
      <Frame>
        <TopAppBar actions={twoActions} logo={logo} type="logo" />
      </Frame>
      <Frame>
        <TopAppBar actions={twoActions} onBack={noop} title="타이틀" type="basic" />
      </Frame>
      <Frame>
        <TopAppBar
          onBack={noop}
          // Figma 검색창: 높이 48, radius 12, 회색 배경, 테두리 없음, 아이콘 20 = SearchBar medium + fill.
          search={<SearchBar appearance="fill" aria-label="검색" size="medium" />}
          type="search"
        />
      </Frame>
      <Frame>
        <TopAppBar actions={twoActions} onBack={noop} title="타이틀" type="big-title" />
      </Frame>
      <Frame>
        <TopAppBar onClose={noop} title="타이틀" type="popup" />
      </Frame>
    </div>
  ),
};

// 긴 제목은 한 줄 말줄임. popup은 닫기 버튼 자리를 비워 겹치지 않는다. 텍스트 버튼도 actions에 넣는다.
export const LongTitle: Story = {
  render: () => (
    <div className="flex flex-col gap-6">
      <Frame>
        <TopAppBar
          actions={twoActions}
          onBack={noop}
          title="제목이 아주 길면 한 줄로 두고 말줄임합니다"
          type="basic"
        />
      </Frame>
      <Frame>
        <TopAppBar
          actions={
            <ButtonText onClick={noop} size="medium" variant="primary">
              편집
            </ButtonText>
          }
          onBack={noop}
          title="제목이 아주 길면 한 줄로 두고 말줄임합니다"
          type="big-title"
        />
      </Frame>
      <Frame>
        <TopAppBar
          onClose={noop}
          title="제목이 아주 길면 한 줄로 두고 말줄임합니다"
          type="popup"
        />
      </Frame>
    </div>
  ),
};

// 뒤로가기가 없으면 제목이 왼쪽 12에서 시작한다.
export const WithoutBack: Story = {
  render: () => (
    <div className="flex flex-col gap-6">
      <Frame>
        <TopAppBar actions={twoActions} title="타이틀" type="basic" />
      </Frame>
      <Frame>
        <TopAppBar actions={twoActions} title="타이틀" type="big-title" />
      </Frame>
    </div>
  ),
};
