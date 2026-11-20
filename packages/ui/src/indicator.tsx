interface IndicatorBaseProps {
  /** 전체 개수. */
  count: number;
  /** 현재 위치(1부터). */
  current: number;
  /** 항목을 부르는 이름. 스크린리더 문구에 쓴다. 기본 "슬라이드". */
  label?: string;
  /** 여백, 위치 같은 레이아웃용이다. */
  className?: string;
}

export interface IndicatorDotProps extends IndicatorBaseProps {
  /** 주면 점이 버튼이 되어 누른 위치(1부터)를 알린다. 없으면 위치 표시만 한다. */
  onSelect?: (position: number) => void;
}

export type IndicatorNumberProps = IndicatorBaseProps;

// 값은 Figma PDS_v2_leejw indicator__dot(343:23518), indicator__number(1170:66159) 기준.
// 점형: 높이 40, 좌우 여백 16, 점 간격 4, 흰 알약(action-default). 점 8x8(element-neutral), 현재 점은 20x8 막대(element-primary).
// 숫자형: 높이 40, 좌우 여백 16, 글자 간격 4, 테두리 border-neutral-light, 배경 surface-elevated-01, 16px SemiBold.
//   현재 값은 text-secondary, "/"와 전체는 text-basic.
// Figma 정의가 없어 정한 것(사용자 확인):
// - 점 개수는 count로 바꿀 수 있다. Figma는 5개이고 가이드는 5개 내외를 권한다. 많으면 숫자형을 쓴다.
// - onSelect가 있으면 점마다 버튼이다(가이드: "슬라이드 1로 이동", 현재 점에 aria-current). 보이는 모양은 그대로 두고
//   누르는 영역만 높이 40 전체와 점 사이 간격까지 넓힌다(점 하나 폭 12, 현재 점 24). 가이드의 48x48은 점 간격 4로는 낼 수 없다.
//   hover·pressed 모양은 Figma에 없어 넣지 않는다(포커스는 브라우저 기본 링).
// - 현재 점이 바뀌면 막대 폭이 0.3초 동안 바뀐다. OS 동작 줄이기면 바로 바뀐다.
// - 숫자형 Figma 위아래 여백 14는 높이 40과 맞지 않아(14+24+14) 높이 40을 따른다. 숫자 변경 애니메이션은 넣지 않았다.

function positionText(count: number, current: number, label: string): string {
  return `${count}개 중 ${current}번째 ${label}`;
}

// 숫자를 한국어로 읽을 때 끝소리에 맞는 조사. 끝자리 0(영·십·백…), 3(삼), 6(육)은 받침이 있어 "으로", 나머지는 "로"(1·7·8은 ㄹ 받침).
function toParticle(n: number): string {
  const last = n % 10;
  return last === 0 || last === 3 || last === 6 ? "으로" : "로";
}

const dotClass = (active: boolean): string =>
  [
    "block h-2 rounded-full transition-[width] duration-300 ease-out motion-reduce:transition-none",
    active ? "w-5 bg-element-primary" : "w-2 bg-element-neutral",
  ].join(" ");

/** 현재 위치를 점으로 보여 준다(Figma indicator__dot). 순서는 중요하지만 숫자가 필요 없는 짧은 목록에 쓴다. */
export function IndicatorDot({
  count,
  current,
  label = "슬라이드",
  onSelect,
  className,
}: IndicatorDotProps): React.JSX.Element {
  const positions = Array.from({ length: count }, (_, i) => i + 1);
  const box = ["inline-flex h-10 items-center rounded-full bg-action-default", className].filter(Boolean).join(" ");

  if (!onSelect) {
    return (
      <span className={`${box} gap-1 px-4`}>
        {positions.map((position) => (
          <span aria-hidden="true" className={dotClass(position === current)} key={position} />
        ))}
        <span className="sr-only">{positionText(count, current, label)}</span>
      </span>
    );
  }

  // 버튼마다 좌우 2px를 붙여 점 간격 4와 바깥 여백 16(14+2)을 맞춘다.
  return (
    <span aria-label={`${label} 선택`} className={`${box} px-3.5`} role="group">
      {positions.map((position) => (
        <button
          aria-current={position === current ? "true" : undefined}
          aria-label={`${label} ${position}${toParticle(position)} 이동`}
          className="flex h-10 cursor-pointer items-center px-0.5"
          key={position}
          onClick={() => {
            onSelect(position);
          }}
          type="button"
        >
          <span className={dotClass(position === current)} />
        </button>
      ))}
    </span>
  );
}

/** "현재 / 전체"로 위치를 보여 준다(Figma indicator__number). 수가 많아 점으로 세기 어려울 때 쓴다. */
export function IndicatorNumber({
  count,
  current,
  label = "슬라이드",
  className,
}: IndicatorNumberProps): React.JSX.Element {
  return (
    <span
      className={[
        "inline-flex h-10 items-center gap-1 whitespace-nowrap rounded-full border border-border-neutral-light bg-surface-elevated-01 px-4 text-body-medium font-semibold",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <span aria-hidden="true" className="text-text-secondary">
        {current}
      </span>
      <span aria-hidden="true" className="text-text-basic">
        /
      </span>
      <span aria-hidden="true" className="text-text-basic">
        {count}
      </span>
      <span className="sr-only">{positionText(count, current, label)}</span>
    </span>
  );
}
