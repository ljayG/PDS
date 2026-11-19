export type BadgeLabelType = "outline" | "solid" | "solid-pastel";
export type BadgeColor =
  | "primary"
  | "secondary"
  | "tertiary"
  | "point"
  | "danger"
  | "warning"
  | "success"
  | "info";
export type BadgeSize = "large" | "medium";

interface BadgeLabelProps {
  /** 라벨 배지(Figma Badge__labeling). 기본 solid-pastel. */
  type?: BadgeLabelType;
  color?: BadgeColor;
  size?: BadgeSize;
  children: React.ReactNode;
  label?: never;
  count?: never;
  max?: never;
}

interface BadgeCountProps {
  /** 숫자 알림 배지. `max`를 넘으면 Figma 표기대로 `+99`처럼 보인다. */
  type: "count";
  count: number;
  /** 보여 줄 최댓값. 기본 99. */
  max?: number;
  /** 스크린리더가 읽을 문구(예: "읽지 않은 알림 120개"). 보이는 `+99` 대신 읽는다. */
  label: string;
  children?: never;
  color?: never;
  size?: never;
}

interface BadgeStatusProps {
  /** 새 항목 알림 배지. 글자는 "N"이다. */
  type: "status";
  children?: never;
  /** 스크린리더가 읽을 문구(예: "새 메시지"). */
  label: string;
  count?: never;
  max?: never;
  color?: never;
  size?: never;
}

interface BadgeDotProps {
  /** 점 알림 배지(6px). */
  type: "dot";
  /** 스크린리더가 읽을 문구(예: "새 기능"). 점은 보이는 글자가 없어 필수다. */
  label: string;
  children?: never;
  count?: never;
  max?: never;
  color?: never;
  size?: never;
}

/**
 * 상태나 분류를 알리는 짧은 표시(Figma Badge). 누를 수 없는 정적인 표시이고 버튼으로 쓰지 않는다.
 * - 라벨 배지(outline, solid, solid-pastel): 글자가 그대로 읽힌다.
 * - 알림 배지(dot, count, status): 보이는 표시 대신 `label`을 읽는다. 색만으로 뜻을 전하지 않도록 필수다.
 *   아이콘 위에 겹칠 때는 감싸는 쪽을 relative로 두고 className(absolute, 위치)으로 놓는다.
 */
export type BadgeProps = (
  | BadgeLabelProps
  | BadgeCountProps
  | BadgeStatusProps
  | BadgeDotProps
) & {
  /** 여백, 정렬, 위치 같은 레이아웃용이다. 크기와 색은 props로 바꾼다. */
  className?: string;
};

// 값은 Figma PDS_v2 Badge(11389:86600) 기준.
// 라벨: large 높이 32, radius 8, 글자 16 / medium 높이 24, radius 6, 글자 15. 좌우 8px, Regular.
const labelSizes: Record<BadgeSize, string> = {
  large: "h-8 rounded-small text-label-medium",
  medium: "h-6 rounded-xsmall text-label-small",
};

// Figma 정의와 다르게 정한 것: warning solid는 Figma가 흰 글자지만 노란 배경과 대비가 약 1.9:1이라
// 글자를 어둡게 했다(WCAG 1.4.3). 노란 배경은 다크모드에서도 그대로라 글자도 모드와 관계없는 text-static을 쓴다.
const labelColors: Record<BadgeLabelType, Record<BadgeColor, string>> = {
  outline: {
    primary: "border border-border-primary text-text-primary",
    secondary: "border border-element-secondary text-text-secondary",
    tertiary: "border border-element-neutral-border text-text-subtle",
    point: "border border-element-point text-text-point",
    danger: "border border-element-danger text-text-danger",
    warning: "border border-border-warning text-text-warning",
    success: "border border-element-success text-text-success",
    info: "border border-element-information text-text-information",
  },
  solid: {
    primary: "bg-element-primary text-text-inverse-static",
    secondary: "bg-element-secondary text-text-inverse-static",
    tertiary: "bg-element-neutral-dark text-text-inverse-static",
    point: "bg-element-point text-text-inverse-static",
    danger: "bg-element-danger text-text-inverse-static",
    warning: "bg-element-warning text-text-static",
    success: "bg-element-success text-text-inverse-static",
    info: "bg-element-information text-text-inverse-static",
  },
  "solid-pastel": {
    primary: "bg-element-primary-lighter text-text-primary",
    secondary: "bg-element-secondary-lighter text-text-secondary",
    tertiary: "bg-element-neutral-lighter text-text-subtle",
    point: "bg-element-point-lighter text-text-point",
    danger: "bg-element-danger-lighter text-text-danger",
    warning: "bg-element-warning-lighter text-text-warning",
    success: "bg-element-success-lighter text-text-success",
    info: "bg-element-information-lighter text-text-information",
  },
};

// 알림: point 배경, 흰 테두리 1px(아이콘·이미지 위에 겹칠 때 구분), 글자 13 SemiBold.
// count는 최소 폭 26, status는 24 고정. dot은 6px에 바깥 흰 링 1px(Figma 에셋의 8px 외곽).
const alertBase =
  "inline-flex h-6 shrink-0 items-center justify-center whitespace-nowrap rounded-full border " +
  "border-border-inverse bg-element-point text-label-xsmall font-semibold text-text-inverse-static";

export function Badge(props: BadgeProps): React.JSX.Element {
  if (props.type === "dot") {
    return (
      <span
        className={[
          "inline-block size-1.5 shrink-0 rounded-full bg-element-point ring-1 ring-border-inverse",
          props.className,
        ]
          .filter(Boolean)
          .join(" ")}
      >
        <span className="sr-only">{props.label}</span>
      </span>
    );
  }

  if (props.type === "count" || props.type === "status") {
    let text = "N";
    if (props.type === "count") {
      const max = props.max ?? 99;
      text = props.count > max ? `+${max}` : String(props.count);
    }
    return (
      <span
        className={[
          alertBase,
          props.type === "count" ? "min-w-6.5 px-2" : "w-6",
          props.className,
        ]
          .filter(Boolean)
          .join(" ")}
      >
        <span aria-hidden="true">{text}</span>
        <span className="sr-only">{props.label}</span>
      </span>
    );
  }

  const {
    type = "solid-pastel",
    color = "primary",
    size = "medium",
    children,
    className,
  } = props;
  return (
    <span
      className={[
        // 굵은 제목 안에 넣어도 Figma대로 Regular가 되게 굵기를 정한다.
        "inline-flex shrink-0 items-center justify-center whitespace-nowrap px-2 font-normal",
        labelSizes[size],
        labelColors[type][color],
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {children}
    </span>
  );
}
