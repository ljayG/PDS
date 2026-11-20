/**
 * large: 높이 6, 양 끝이 둥근 막대. 페이지나 영역 안에서 쓴다.
 * fill: 높이 3, 채움 끝만 둥근 얇은 막대. 화면 상단에 전체 폭으로 붙여 쓴다.
 */
export type ProgressBarType = "large" | "fill";

interface ProgressBaseProps {
  /** 진행률(0~100). 범위 밖이면 잘라낸다. */
  value: number;
  /** 무엇의 진행률인지 알리는 이름. 기본 "진행률". 화면에 글자가 있으면 대신 aria-labelledby를 쓴다. */
  "aria-label"?: string;
  "aria-labelledby"?: string;
  /** 여백, 정렬, 폭 같은 레이아웃용이다. */
  className?: string;
}

export interface ProgressBarProps extends ProgressBaseProps {
  /** 기본 large. */
  type?: ProgressBarType;
}

export type ProgressCircleProps = ProgressBaseProps;

// 값은 Figma PDS_v2_leejw progress_bar(9102:199942), circular-determinate(11163:38363) 기준.
// 선형: 트랙 element-primary-light, 채움 element-primary. large는 높이 6·radius full, fill은 높이 3·채움 오른쪽 끝만 radius min(4).
// 원형(48): 반지름 22·두께 4·끝 둥근 선. 채움(element-primary)은 12시에서 시계 방향, 트랙(element-primary-lighter)은 나머지이고
//   둘 사이에 양쪽으로 20°씩(선 끝의 둥근 부분을 빼면 약 4px) 틈을 둔다(Material 3, Figma SVG 측정).
// Figma 정의가 없어 정한 것(사용자 확인):
// - large의 Figma 안쪽 여백(좌우 24, 위아래 4)과 fill의 위아래 4는 넣지 않는다. 여백은 쓰는 쪽이 className으로 준다.
// - 값이 바뀌면 채움이 0.3초 동안 부드럽게 바뀐다. OS 동작 줄이기면 바로 바뀐다.
// - % 글자는 그리지 않는다. 필요하면 쓰는 쪽이 옆에 둔다(Figma 샘플). 100%가 되면 숨기고 완료 안내를 하는 것도 쓰는 쪽이 한다(가이드).
// - 원형의 채움 길이는 값에 비례하게 계산한다(Figma variant 6개는 손으로 그려 비율이 조금씩 다르다). 0%는 트랙만, 100%는 채움만 원 전체.
// - 숫자가 아니면(NaN, 예: 전체가 0인 나누기) 0으로 본다.
const clamp = (value: number): number => (Number.isNaN(value) ? 0 : Math.min(100, Math.max(0, value)));

const motion = "duration-300 ease-out motion-reduce:transition-none";

const tracks: Record<ProgressBarType, { track: string; bar: string }> = {
  large: { track: "h-1.5 rounded-full", bar: "rounded-full" },
  fill: { track: "h-0.75", bar: "rounded-r-min" },
};

function progressProps(
  value: number,
  label?: string,
  labelledBy?: string,
): React.AriaAttributes & { role: "progressbar" } {
  // progressbar는 이름이 꼭 필요한 역할이라 둘 다 없으면 "진행률"로 읽힌다.
  return {
    "aria-label": labelledBy ? label : (label ?? "진행률"),
    "aria-labelledby": labelledBy,
    "aria-valuemax": 100,
    "aria-valuemin": 0,
    "aria-valuenow": Math.round(value),
    role: "progressbar",
  };
}

/** 시작과 끝이 분명한 작업의 진행률(Figma progress bar). 진행률을 모르면 Spinner를 쓴다(Figma 가이드). */
export function ProgressBar({
  value,
  type = "large",
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
  className,
}: ProgressBarProps): React.JSX.Element {
  const percent = clamp(value);
  const style = tracks[type];
  return (
    <div
      {...progressProps(percent, ariaLabel, ariaLabelledby)}
      className={["w-full overflow-hidden bg-element-primary-light", style.track, className].filter(Boolean).join(" ")}
    >
      <div
        className={`h-full bg-element-primary transition-[width] ${motion} ${style.bar}`}
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}

// 원형은 원 둘레를 360(pathLength)으로 두고 각도로 계산한다. -90° 돌려 12시에서 시작한다.
const GAP = 20;

/** 진행률을 원으로 보여 준다(Figma circular-determinate, 48px). */
export function ProgressCircle({
  value,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
  className,
}: ProgressCircleProps): React.JSX.Element {
  const percent = clamp(value);
  // 0, 100(읽히는 값 기준)에서는 틈 없이 원 하나만 보인다. 100에서도 트랙은 원 전체로 두고 채움이 덮는다
  // (트랙을 바로 숨기면 채움이 늘어나는 0.3초 동안 빈 곳이 보인다).
  const full = Math.round(percent) >= 100;
  const empty = Math.round(percent) <= 0;
  const indicator = full ? 360 : (percent / 100) * (360 - 2 * GAP);
  const whole = full || empty;
  const trackStart = GAP / 2 + indicator + GAP;
  const track = whole ? 360 : 360 - GAP / 2 - trackStart;
  const transition = `transition-[stroke-dasharray,stroke-dashoffset] ${motion}`;
  return (
    <svg
      {...progressProps(percent, ariaLabel, ariaLabelledby)}
      className={["size-12 shrink-0 -rotate-90", className].filter(Boolean).join(" ")}
      fill="none"
      viewBox="0 0 48 48"
    >
      <circle
        className={`stroke-element-primary-lighter ${transition}`}
        cx={24}
        cy={24}
        pathLength={360}
        r={22}
        strokeDasharray={`${track} 360`}
        strokeDashoffset={whole ? 0 : -trackStart}
        strokeLinecap="round"
        strokeWidth={4}
      />
      <circle
        className={`stroke-element-primary ${transition}`}
        cx={24}
        cy={24}
        pathLength={360}
        r={22}
        strokeDasharray={`${indicator} 360`}
        strokeDashoffset={full ? 0 : -GAP / 2}
        strokeLinecap="round"
        strokeOpacity={empty ? 0 : 1}
        strokeWidth={4}
      />
    </svg>
  );
}
