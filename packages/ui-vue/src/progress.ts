// ProgressBar와 ProgressCircle이 함께 쓰는 내부 조각이다(exports에 넣지 않는다). @acme/ui progress-bar.tsx와 같은 규칙이다.

// 숫자가 아니면(NaN, 예: 전체가 0인 나누기) 0으로 본다. 범위 밖이면 0~100으로 잘라낸다.
export const clamp = (value: number): number => (Number.isNaN(value) ? 0 : Math.min(100, Math.max(0, value)));

// 값이 바뀌면 채움이 0.3초 동안 부드럽게 바뀐다. OS 동작 줄이기면 바로 바뀐다.
export const motion = "duration-300 ease-out motion-reduce:transition-none";

/** 진행률 공통 props. */
export interface ProgressProps {
  /** 진행률(0~100). 범위 밖이면 잘라낸다. */
  value: number;
  /** 무엇의 진행률인지 알리는 이름. 기본 "진행률". 화면에 글자가 있으면 대신 aria-labelledby를 쓴다. */
  ariaLabel?: string;
  ariaLabelledby?: string;
}

// role과 aria-value*는 쓰는 쪽에서 넘기지 않는다. Vue 속성 상속은 이 값들 뒤에 합쳐져 덮어쓴다(React는 받지 않는다).
export function progressAttrs(value: number, label?: string, labelledBy?: string): Record<string, unknown> {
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
