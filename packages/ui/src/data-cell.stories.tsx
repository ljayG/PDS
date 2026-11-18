import type { Meta, StoryObj } from "@storybook/react";
import { DataCell, DataCellList } from "./data-cell";
import type {
  DataCellLabelSize,
  DataCellValueColor,
  DataCellValueSize,
} from "./data-cell";
import { avatar, CertifiedIcon } from "./story-parts";

const labelSizes: DataCellLabelSize[] = ["large", "medium", "small"];
const valueSizes: DataCellValueSize[] = [
  "large-bold",
  "medium-bold",
  "medium",
  "small-bold",
  "small",
];
const valueColors: DataCellValueColor[] = [
  "basic",
  "primary",
  "positive",
  "negative",
];

const meta: Meta<typeof DataCell> = {
  title: "Data Display/DataCell",
  component: DataCell,
  args: {
    label: "data-label",
    labelSub: "description",
    value: "data-value",
    valueSub: "value-description",
    labelSize: "medium",
    valueSize: "medium",
    valueColor: "basic",
    labelColor: "subtle",
  },
  argTypes: {
    labelSize: { control: { type: "radio" }, options: labelSizes },
    valueSize: { control: { type: "radio" }, options: valueSizes },
    valueColor: { control: { type: "radio" }, options: valueColors },
    labelColor: { control: { type: "radio" }, options: ["subtle", "basic"] },
  },
  render: (args) => (
    <DataCellList className="w-87.5">
      <DataCell {...args} />
    </DataCellList>
  ),
};

export default meta;

type Story = StoryObj<typeof DataCell>;

export const Default: Story = {};

export const WithImageAndIcon: Story = {
  args: {
    image: avatar,
    labelIcon: <CertifiedIcon />,
    labelIconLabel: "인증됨",
  },
};

// 이미지가 없으면 위쪽 정렬: 라벨과 값의 첫 줄이 나란하다.
export const WithoutImage: Story = { args: { valueSub: undefined } };

// 수익률은 색과 함께 +, − 기호를 넣는다.
export const ValueColors: Story = {
  render: () => (
    <DataCellList className="w-87.5 gap-4">
      <DataCell label="기본" value="10,000원" />
      <DataCell
        label="할인"
        value="5,000원"
        valueColor="primary"
        valueSize="medium-bold"
      />
      <DataCell
        label="수익률"
        value="+12.4%"
        valueColor="positive"
        valueSize="medium-bold"
      />
      <DataCell
        label="수익률"
        value="−3.1%"
        valueColor="negative"
        valueSize="medium-bold"
      />
    </DataCellList>
  ),
};
