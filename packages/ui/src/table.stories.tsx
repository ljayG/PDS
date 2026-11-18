import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "./table";
import type { TableHeaderType, TableSize, TableSort } from "./table";

const headerTypes: TableHeaderType[] = ["primary", "secondary", "tertiary"];
const sizes: TableSize[] = ["medium", "small"];

interface Args {
  headerType: TableHeaderType;
  size: TableSize;
  bordered: boolean;
}

const meta: Meta<Args> = {
  title: "Data Display/Table",
  args: { headerType: "primary", size: "medium", bordered: false },
  argTypes: {
    headerType: { control: { type: "radio" }, options: headerTypes },
    size: { control: { type: "radio" }, options: sizes },
    bordered: { control: { type: "boolean" } },
  },
};

export default meta;

type Story = StoryObj<Args>;

const coverage = [
  ["해외병원 상해 의료비 (실손)", "3,000만"],
  ["해외병원 질병 의료비 (실손)", "3,000만"],
  ["국내병원 상해 의료비 (실손)", "5,000만"],
];

export const Default: Story = {
  render: (args) => (
    <Table caption="보장내용" className="w-87.5" {...args}>
      <TableHead>
        <TableRow>
          <TableHeaderCell className="w-60">보장내용</TableHeaderCell>
          <TableHeaderCell>표준</TableHeaderCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {coverage.map(([name, amount]) => (
          <TableRow key={name}>
            <TableCell>{name}</TableCell>
            <TableCell align="right">{amount}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  ),
};

const funds = [
  { name: "글로벌 성장주", rate: 12.4, fee: 0.8 },
  { name: "국내 배당주", rate: 6.1, fee: 0.5 },
  { name: "미국 채권", rate: 3.2, fee: 0.3 },
  { name: "신흥국 혼합", rate: -1.8, fee: 1.1 },
];

type SortKey = "rate" | "fee";

// 헤더를 누르면 오름차순 → 내림차순으로 바뀐다. 정렬된 열만 aria-sort로 상태를 알린다.
export const Sortable: Story = {
  render: function Render() {
    const [sortKey, setSortKey] = useState<SortKey>("rate");
    const [direction, setDirection] =
      useState<Exclude<TableSort, "none">>("descending");
    const sorted = [...funds].sort((a, b) =>
      direction === "ascending"
        ? a[sortKey] - b[sortKey]
        : b[sortKey] - a[sortKey],
    );
    const sortOf = (key: SortKey): TableSort =>
      key === sortKey ? direction : "none";
    const toggle = (key: SortKey): void => {
      if (key === sortKey)
        setDirection((value) =>
          value === "ascending" ? "descending" : "ascending",
        );
      else {
        setSortKey(key);
        setDirection("ascending");
      }
    };
    return (
      <Table caption="펀드 수익률과 보수" className="w-87.5">
        <TableHead>
          <TableRow>
            <TableHeaderCell align="left">상품</TableHeaderCell>
            <TableHeaderCell
              align="right"
              onSort={() => {
                toggle("rate");
              }}
              sort={sortOf("rate")}
            >
              수익률
            </TableHeaderCell>
            <TableHeaderCell
              align="right"
              onSort={() => {
                toggle("fee");
              }}
              sort={sortOf("fee")}
            >
              보수
            </TableHeaderCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {sorted.map((fund) => (
            <TableRow key={fund.name}>
              <TableCell>{fund.name}</TableCell>
              <TableCell align="right">{`${fund.rate > 0 ? "+" : ""}${fund.rate}%`}</TableCell>
              <TableCell align="right">{`${fund.fee}%`}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    );
  },
};

// 화면보다 넓은 표: 감싸는 영역이 가로로 스크롤되고(키보드로도), 첫 열은 sticky로 왼쪽에 남는다.
export const StickyFirstColumn: Story = {
  render: () => (
    <Table
      caption="월별 거래 내역"
      className="w-87.5"
      headerType="secondary"
      size="small"
    >
      <TableHead>
        <TableRow>
          <TableHeaderCell sticky>계좌</TableHeaderCell>
          {["1월", "2월", "3월", "4월", "5월", "6월"].map((month) => (
            <TableHeaderCell className="w-24" key={month}>
              {month}
            </TableHeaderCell>
          ))}
        </TableRow>
      </TableHead>
      <TableBody>
        {["입출금", "적금", "예금"].map((account) => (
          <TableRow key={account}>
            <TableHeaderCell sticky>{account}</TableHeaderCell>
            {[120, 80, 150, 90, 200, 60].map((value, index) => (
              // eslint-disable-next-line react/no-array-index-key -- 고정 예시 값
              <TableCell align="right" key={index}>
                {`${value}만원`}
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  ),
};

// colspan, rowspan이 있어도 선이 끊기지 않는지 확인한다(bordered + 첫 열 고정).
export const Spans: Story = {
  render: () => (
    <Table bordered caption="통화별 잔고" className="w-87.5">
      <TableHead>
        <TableRow>
          <TableHeaderCell sticky>통화</TableHeaderCell>
          <TableHeaderCell colSpan={2}>잔고</TableHeaderCell>
        </TableRow>
      </TableHead>
      <TableBody>
        <TableRow>
          <TableHeaderCell rowSpan={2} sticky>
            미국달러
          </TableHeaderCell>
          <TableCell>외화잔고</TableCell>
          <TableCell align="right">12.33USD</TableCell>
        </TableRow>
        <TableRow>
          <TableCell>기준환율</TableCell>
          <TableCell align="right">1,380.5</TableCell>
        </TableRow>
        <TableRow>
          <TableHeaderCell sticky>합계</TableHeaderCell>
          <TableCell align="right" colSpan={2}>
            17,021원
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
  ),
};
