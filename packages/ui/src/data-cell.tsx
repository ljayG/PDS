export type DataCellLabelSize = "large" | "medium" | "small";
export type DataCellValueSize = "large-bold" | "medium-bold" | "medium" | "small-bold" | "small";
/** positive, negative는 색만으로 뜻을 전하지 않도록 값 글자에 +, − 기호를 함께 넣어야 한다(WCAG 1.4.1). */
export type DataCellValueColor = "basic" | "primary" | "positive" | "negative";
export type DataCellLabelColor = "subtle" | "basic";

export interface DataCellListProps {
  /** DataCell들. */
  children: React.ReactNode;
  /** 여백, 정렬, 칸 간격(gap) 같은 레이아웃용이다. 기본 간격은 없다(Figma 샘플은 크기에 따라 large 20, medium 16, small 12). */
  className?: string;
}

// 값은 Figma PDS_v2 Data-cell(11418:37245) 기준. 가이드대로 단독으로 쓰지 않고 목록 안에서 쓴다.
// 라벨-값 짝이라 dl(dt 라벨, dd 값)로 만들어 스크린리더가 짝으로 읽게 한다. 묶음 사이 구분선은 감싸는 쪽 className으로 그린다.
/** Data cell 묶음(dl). */
export function DataCellList({ children, className }: DataCellListProps): React.JSX.Element {
  return <dl className={["flex flex-col", className].filter(Boolean).join(" ")}>{children}</dl>;
}

const labelSizes: Record<DataCellLabelSize, { text: string; icon: string }> = {
  large: { text: "text-label-large", icon: "size-5" },
  medium: { text: "text-label-medium", icon: "size-4.5" },
  small: { text: "text-label-small", icon: "size-4" },
};

const valueSizes: Record<DataCellValueSize, string> = {
  "large-bold": "text-label-large font-semibold",
  "medium-bold": "text-label-medium font-semibold",
  medium: "text-label-medium",
  "small-bold": "text-label-small font-semibold",
  small: "text-label-small",
};

const valueColors: Record<DataCellValueColor, string> = {
  basic: "text-text-basic",
  primary: "text-text-primary",
  positive: "text-text-success",
  negative: "text-text-danger",
};

const labelColors: Record<DataCellLabelColor, string> = {
  subtle: "text-text-subtle",
  basic: "text-text-basic",
};

export interface DataCellProps {
  /** 왼쪽 라벨(dt). */
  label: React.ReactNode;
  /** 라벨 아래 보조 문구. */
  labelSub?: React.ReactNode;
  /** 라벨 오른쪽 아이콘(svg). 크기는 라벨 크기(20/18/16px)에 맞춰지고 기본은 장식이다. */
  labelIcon?: React.ReactNode;
  /** 아이콘에 뜻이 있으면(예: 인증됨) 스크린리더가 읽을 이름. */
  labelIconLabel?: string;
  /** 오른쪽 값(dd). 오른쪽 정렬, 줄바꿈 없음. */
  value: React.ReactNode;
  /** 값 아래 보조 문구. */
  valueSub?: React.ReactNode;
  /** 왼쪽 원형 이미지(24px, img 등). 있으면 세로 가운데, 없으면 위쪽 정렬이다. */
  image?: React.ReactNode;
  labelSize?: DataCellLabelSize;
  valueSize?: DataCellValueSize;
  valueColor?: DataCellValueColor;
  /** 라벨 색. 기본은 Figma 변형의 회색(subtle)이고, 샘플처럼 진하게 쓸 때 basic. */
  labelColor?: DataCellLabelColor;
  /** 여백, 정렬 같은 레이아웃용이다. 크기와 색은 props로 바꾼다. */
  className?: string;
}

// Figma 정의가 없어 정한 것:
// - 세로 정렬: 이미지가 있으면 가운데, 없으면 위쪽(Figma 이슈 표 메모). 변형은 모두 가운데다.
// - 보조 문구 색: 변형 하나(large 라벨 + medium-bold 값)만 subtler라 나머지와 같은 subtle로 통일했다.
// - 값 색 positive, negative: 가이드의 수익률 예를 기존 success, danger 글자 토큰으로 만들었다.
const subText = "text-label-xsmall text-text-subtle";

/** 라벨 | 값 한 쌍(Figma data-cell). DataCellList 안에서 쓴다. */
export function DataCell({
  label,
  labelSub,
  labelIcon,
  labelIconLabel,
  value,
  valueSub,
  image,
  labelSize = "medium",
  valueSize = "medium",
  valueColor = "basic",
  labelColor = "subtle",
  className,
}: DataCellProps): React.JSX.Element {
  const labelStyle = labelSizes[labelSize];
  const align = image ? "items-center" : "items-start";
  return (
    <div className={[`flex gap-3 ${align}`, className].filter(Boolean).join(" ")}>
      <dt className={`flex min-w-0 flex-1 gap-3 ${align}`}>
        {image ? (
          <span className="size-6 shrink-0 overflow-hidden rounded-full [&>*]:size-full">{image}</span>
        ) : null}
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className={`flex items-center gap-1 ${labelStyle.text} ${labelColors[labelColor]}`}>
            {label}
            {labelIcon ? (
              <span aria-hidden="true" className={`inline-flex shrink-0 ${labelStyle.icon} [&>svg]:size-full`}>
                {labelIcon}
              </span>
            ) : null}
            {labelIcon && labelIconLabel ? <span className="sr-only">{labelIconLabel}</span> : null}
          </span>
          {labelSub ? <span className={subText}>{labelSub}</span> : null}
        </span>
      </dt>
      <dd className="flex shrink-0 flex-col items-end gap-0.5 text-right whitespace-nowrap">
        <span className={`${valueSizes[valueSize]} ${valueColors[valueColor]}`}>{value}</span>
        {valueSub ? <span className={subText}>{valueSub}</span> : null}
      </dd>
    </div>
  );
}
