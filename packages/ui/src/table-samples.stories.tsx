import type { Meta, StoryObj } from "@storybook/react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "./table";
import type { TableHeaderType, TableSize } from "./table";

// Figma PDS_v2 Table 샘플(11389:88506)을 Table 컴포넌트로 옮긴 스토리. 컴포넌트가 아니라 사용 예시다.
// 화면 폭 390px, 좌우 여백 20px, 표 사이 간격 40px. 상단 status bar, top app bar는 옮기지 않았다.
// Figma 아이콘(filter, check_circle)은 에셋을 받지 않아 임의로 그렸다.
const meta: Meta = {
  title: "Samples/Table",
  decorators: [
    (Story) => (
      <div className="w-97.5 px-5 pt-4">
        <Story />
      </div>
    ),
  ],
};

export default meta;

type Story = StoryObj;

const variants: { headerType: TableHeaderType; size: TableSize }[] = [
  { headerType: "primary", size: "medium" },
  { headerType: "secondary", size: "small" },
];

const coverage = [
  ["해외병원 상해 의료비 (실손)", "3,000만"],
  ["해외병원 질병 의료비 (실손)", "3,000만"],
  ["국내병원 상해 의료비 (실손)", "5,000만"],
  ["국내병원 질병 의료비 (실손)", "5,000만"],
];

// Figma 11389:88509: 열 제목이 위에 있는 표. 첫 열 240, 값은 오른쪽 정렬.
export const Rows: Story = {
  render: () => (
    <div className="flex flex-col gap-10">
      {variants.map(({ headerType, size }) => (
        <Table
          caption="보장내용별 보장 금액"
          headerType={headerType}
          key={headerType}
          size={size}
        >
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
      ))}
    </div>
  ),
};

const services = [
  {
    title: "증권 업무",
    items: [
      "온라인 매체 이용방법",
      "각 시장별 매매 및 결제제도",
      "거래신청방법",
    ],
  },
  {
    title: "금융 상품 업무",
    items: ["미수금/ 반대매매", "신용/대출업무", "담보유지비율, 담보부족 금액"],
  },
];

// Figma 11389:88539: 행 제목이 왼쪽에 있는 표. 행 제목 120, 내용은 목록.
export const Columns: Story = {
  render: () => (
    <div className="flex flex-col gap-10">
      {variants.map(({ headerType, size }) => (
        <Table
          caption="업무별 안내 항목"
          headerType={headerType}
          key={headerType}
          size={size}
        >
          <TableBody>
            {services.map((service) => (
              <TableRow key={service.title}>
                <TableHeaderCell className="w-30">
                  {service.title}
                </TableHeaderCell>
                <TableCell>
                  <ul className="list-disc ps-6">
                    {service.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      ))}
    </div>
  ),
};

function FilterIcon(): React.JSX.Element {
  return (
    <svg
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeWidth={1.4}
      viewBox="0 0 16 16"
    >
      <path d="M2.5 4h11M4.5 8h7M6.5 12h3" />
    </svg>
  );
}

function CheckCircleIcon(): React.JSX.Element {
  return (
    <svg
      aria-hidden="true"
      className="size-4 shrink-0 text-icon-primary"
      fill="none"
      viewBox="0 0 16 16"
    >
      <circle cx="8" cy="8" fill="currentColor" opacity="0.1" r="7" />
      <path
        d="m5 8 2 2 4-4"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.4}
      />
    </svg>
  );
}

const balances = [
  { label: "외화잔고", value: "12.33USD" },
  { label: "기준환율", value: "12.33USD" },
  { label: "매매증거금", value: "12.33USD" },
  { label: "사용가능금액", sub: "외화", value: "13.33" },
];

// Figma 11389:89556: 행 제목(미국달러)을 rowspan으로 묶은 표(bordered)와, custom 영역이 있는 가로형 표.
export const Mixed: Story = {
  render: () => (
    <div className="flex flex-col gap-10">
      {variants.map(({ headerType, size }) => (
        <Table
          bordered
          caption="통화별 외화 잔고"
          headerType={headerType}
          key={headerType}
          size={size}
        >
          <TableHead>
            <TableRow>
              <TableHeaderCell className="w-20" divider>
                통화
                <br />
                코드명
              </TableHeaderCell>
              <TableHeaderCell className="w-30">구분</TableHeaderCell>
              <TableHeaderCell>금액</TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {balances.map((row, index) => (
              <TableRow key={row.label}>
                {index === 0 ? (
                  <TableHeaderCell rowSpan={balances.length}>
                    미국달러
                  </TableHeaderCell>
                ) : null}
                <TableCell sub={row.sub}>{row.label}</TableCell>
                <TableCell align="right">{row.value}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      ))}
      <Table caption="custom 영역 예시">
        <TableHead>
          <TableRow>
            <TableHeaderCell>label</TableHeaderCell>
            <TableHeaderCell icon={<FilterIcon />}>label</TableHeaderCell>
            <TableHeaderCell>label</TableHeaderCell>
          </TableRow>
        </TableHead>
        <TableBody>
          <TableRow>
            <TableCell>내용</TableCell>
            <TableCell>내용</TableCell>
            <TableCell>
              <span className="inline-flex items-center gap-1">
                custom-area
                <CheckCircleIcon />
              </span>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>
  ),
};
