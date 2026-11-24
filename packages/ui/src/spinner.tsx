export type SpinnerSize = 16 | 20 | 24 | 32 | 40 | 48;

export interface SpinnerProps {
  /**
   * 크기(px). Figma 크기 6단계. 기본 48. 전체 화면·페이지는 크게, 리스트·버튼 안은 작게 쓴다.
   * Button 아이콘 자리에 넣을 때는 그 자리 크기에 맞춘다(large 버튼 20, 그보다 작은 버튼은 16).
   */
  size?: SpinnerSize;
  /** 스크린리더가 읽는 이름. 기본 "로딩 중". */
  label?: string;
  /** 여백, 정렬 같은 레이아웃용이다. */
  className?: string;
}

// 값은 Figma PDS_v2_leejw spinner(343:42757) 기준. 트랙 원(element-primary-light)과 끝이 둥근 호(element-primary).
// 링 두께는 크기의 1/8이고 크기별 Figma SVG는 같은 모양을 줄인 것이라, 48px 기준 viewBox를 줄여 쓴다.
// 트랙은 Figma path 그대로, 호는 길이를 움직이려고 같은 위치·두께(반지름 21, 두께 6)의 원 선(stroke)으로 그린다.
// Figma 정의가 없어 정한 것(사용자 확인):
// - 참고 로딩바처럼 전체가 2초에 한 바퀴 돌고, 호는 1.5초마다 점에서 약 72%까지 늘었다 줄어든다(theme.css spinner 애니메이션).
// - OS 동작 줄이기(prefers-reduced-motion)면 길이 변화를 끄고 1/4 호가 3초에 한 바퀴 천천히 돈다(멈추면 멈춘 화면으로 오해할 수 있다).
// - role="status"와 숨긴 글자(label)로 스크린리더에 알린다. 안내 문구는 쓰는 쪽이 옆에 둔다.
//   상태 영역이 내용과 함께 처음 나타나면 일부 스크린리더(NVDA, JAWS)는 읽지 않는다. 알림이 꼭 필요하면
//   미리 있는 상태 영역 안에서 Spinner를 바꿔 넣는다.
const sizes: Record<SpinnerSize, string> = {
  16: "size-4",
  20: "size-5",
  24: "size-6",
  32: "size-8",
  40: "size-10",
  48: "size-12",
};

const trackPath =
  "M42.0001 24C42.0001 14.0589 33.9412 6 24.0001 6C14.059 6 6.00008 14.0589 6.00008 24C6.00008 33.9411 14.059 42 24.0001 42V48C10.7452 48 7.76588e-05 37.2548 7.76588e-05 24C7.76588e-05 10.7452 10.7452 0 24.0001 0C37.2549 0 48.0001 10.7452 48.0001 24C48.0001 37.2548 37.2549 48 24.0001 48V42C33.9412 42 42.0001 33.9411 42.0001 24Z";

/** 끝나는 시간을 알 수 없는 작업이 진행 중임을 알리는 회전 표시(Figma spinner). 10초 넘게 걸리면 오류·다시 시도 안내를 함께 둔다(Figma 가이드). */
export function Spinner({ size = 48, label = "로딩 중", className }: SpinnerProps): React.JSX.Element {
  return (
    <span className={["inline-flex shrink-0", sizes[size], className].filter(Boolean).join(" ")} role="status">
      <svg
        aria-hidden="true"
        className="size-full animate-spinner-rotate motion-reduce:[animation-duration:3s]"
        fill="none"
        viewBox="0 0 48 48"
      >
        <path className="fill-element-primary-light" d={trackPath} />
        {/* 동작 줄이기면 둘레(132)의 1/4 길이로 고정한다. */}
        <circle
          className="animate-spinner-stretch stroke-element-primary motion-reduce:animate-none motion-reduce:[stroke-dasharray:33_210]"
          cx={24}
          cy={24}
          r={21}
          strokeLinecap="round"
          strokeWidth={6}
        />
      </svg>
      <span className="sr-only">{label}</span>
    </span>
  );
}
