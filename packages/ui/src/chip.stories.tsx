import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { Chip, ChipCard, ChipGroup } from "./chip";
import type { ChipIndicator, ChipSize } from "./chip";

const sizes: ChipSize[] = ["large", "medium", "small"];
const indicators: ChipIndicator[] = ["border", "check"];

interface PlaygroundArgs {
  type: "single" | "multi";
  size: ChipSize;
  indicator: ChipIndicator;
  disabled: boolean;
}

const meta: Meta<PlaygroundArgs> = {
  title: "Selection/Chip",
  args: { type: "single", size: "large", indicator: "border", disabled: false },
  argTypes: {
    type: { control: { type: "radio" }, options: ["single", "multi"] },
    size: { control: { type: "radio" }, options: sizes },
    indicator: { control: { type: "radio" }, options: indicators },
    disabled: { control: { type: "boolean" } },
  },
};

export default meta;

type Story = StoryObj<PlaygroundArgs>;

const regions = ["전체", "서울", "경기", "인천"];

const regionChips = regions.map((region) => (
  <Chip key={region} value={region}>
    {region}
  </Chip>
));

export const Default: Story = {
  render: ({ type, ...args }) =>
    type === "multi" ? (
      <ChipGroup aria-label="이용 지역" defaultValue={["전체"]} type="multi" {...args}>
        {regionChips}
      </ChipGroup>
    ) : (
      <ChipGroup aria-label="이용 지역" defaultValue="전체" type="single" {...args}>
        {regionChips}
      </ChipGroup>
    ),
};

// single 선택 표시 두 가지: 테두리(Figma 변형)와 체크(Figma 가이드)
export const SingleIndicators: Story = {
  render: () => (
    <div className="flex flex-col gap-6">
      {indicators.map((indicator) => (
        <ChipGroup
          aria-label={`수령방법 ${indicator}`}
          defaultValue="택배"
          indicator={indicator}
          key={indicator}
          type="single"
        >
          {["택배", "방문", "퀵"].map((item) => (
            <Chip key={item} value={item}>
              {item}
            </Chip>
          ))}
        </ChipGroup>
      ))}
    </div>
  ),
};

function HeartIcon({ filled = false }: { filled?: boolean }): React.JSX.Element {
  return (
    <svg fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
      <path d="M12 20s-7-4.35-7-10a4 4 0 0 1 7-2.65A4 4 0 0 1 19 10c0 5.65-7 10-7 10Z" />
    </svg>
  );
}

export const WithIcon: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      {sizes.map((size) => (
        <ChipGroup aria-label={`관심 ${size}`} defaultValue={["a"]} key={size} size={size} type="multi">
          <Chip checkedIcon={<HeartIcon filled />} icon={<HeartIcon />} value="a">
            chip unit
          </Chip>
          <Chip checkedIcon={<HeartIcon filled />} icon={<HeartIcon />} value="b">
            chip unit
          </Chip>
        </ChipGroup>
      ))}
    </div>
  ),
};

export const Disabled: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <ChipGroup aria-label="single 비활성" defaultValue="b" type="single">
        <Chip value="a">사용 가능</Chip>
        <Chip disabled value="b">
          선택된 비활성
        </Chip>
        <Chip disabled value="c">
          비활성
        </Chip>
      </ChipGroup>
      <ChipGroup aria-label="multi 비활성" defaultValue={["b"]} type="multi">
        <Chip value="a">사용 가능</Chip>
        <Chip disabled value="b">
          선택된 비활성
        </Chip>
        <Chip disabled value="c">
          비활성
        </Chip>
      </ChipGroup>
    </div>
  ),
};

const dummyImage = (
  <span className="block border border-border-neutral-light bg-surface-neutral-subtler" />
);

export const CardGrid: Story = {
  render: () => (
    <div className="w-87.5">
      <ChipGroup aria-label="상품 선택" defaultValue={["2"]} type="multi">
        {["레이블", "레이블", "레이블", "글자가 몇글자까지 들어갈까", "레이블", "레이블"].map(
          (label, index) => (
            // eslint-disable-next-line react/no-array-index-key -- 고정 예시 목록
            <ChipCard image={dummyImage} key={index} value={String(index)}>
              {label}
            </ChipCard>
          ),
        )}
      </ChipGroup>
    </div>
  ),
};

export const CardList: Story = {
  render: () => (
    <div className="w-87.5">
      <ChipGroup aria-label="계좌 선택" className="flex-col" defaultValue="b" type="single">
        {["a", "b", "c"].map((value) => (
          <ChipCard description="레이블" image={dummyImage} key={value} layout="list" value={value}>
            레이블
          </ChipCard>
        ))}
        <ChipCard description="레이블" disabled image={dummyImage} layout="list" value="d">
          비활성
        </ChipCard>
      </ChipGroup>
    </div>
  ),
};

export const CardWithoutCheck: Story = {
  render: () => (
    <div className="w-87.5">
      <ChipGroup aria-label="옵션" defaultValue="a" type="single">
        {["a", "b", "c"].map((value) => (
          <ChipCard image={dummyImage} key={value} showCheck={false} value={value}>
            레이블
          </ChipCard>
        ))}
      </ChipGroup>
    </div>
  ),
};

// Figma 샘플(11364:50966): 390px 화면, 좌우 20px 여백
export const Sample: Story = {
  render: function Render() {
    const [colors, setColors] = useState(["all", "black", "yellow"]);
    return (
      <div className="flex w-97.5 flex-col gap-6 px-5">
        <div className="flex flex-col gap-2">
          <span className="text-label-small text-text-subtle" id="sample-region">
            이용 지역
          </span>
          <ChipGroup aria-labelledby="sample-region" defaultValue="전체" type="single">
            {regions.map((region) => (
              <Chip className="flex-1" key={region} value={region}>
                {region}
              </Chip>
            ))}
          </ChipGroup>
        </div>
        <div className="flex flex-col gap-2">
          <span className="text-label-small text-text-subtle" id="sample-color">
            색상
          </span>
          <ChipGroup
            aria-labelledby="sample-color"
            onChange={setColors}
            size="medium"
            type="multi"
            value={colors}
          >
            {["all", "black", "yellow", "red", "brown", "blue", "orange", "green", "white", "purple"].map(
              (color) => (
                <Chip key={color} value={color}>
                  {color}
                </Chip>
              ),
            )}
          </ChipGroup>
        </div>
      </div>
    );
  },
};
