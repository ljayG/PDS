import type { IconData, IconShape, IconSize } from "@acme/icons";

export type { IconSize } from "@acme/icons";

export interface IconProps {
  /** 아이콘 데이터. `@acme/icons`에서 가져온다(예: `import { close } from "@acme/icons"`). */
  icon: IconData;
  /**
   * 크기(px). Figma 디자인 스타일의 7단계만 쓴다. 그 크기로 따로 그린 원본이 있으면 그것을, 없으면 기준 그림을 줄여 쓴다.
   * 생략하면 크기 클래스를 붙이지 않아 감싸는 쪽이 크기를 정한다(예: ButtonIcon의 `[&>svg]:size-6`, className).
   * size를 주면 className에 크기 클래스(size-*)를 넣지 않는다(같은 속성이 겹친다).
   * ButtonIcon 안에서는 생략한다. ButtonIcon의 크기 규칙이 우선해 size의 크기는 무시되고 그림만 바뀐다.
   */
  size?: IconSize;
  /** 의미가 있는 아이콘이면 이름을 준다(role="img"). 없으면 장식으로 보고 스크린리더에서 뺀다. */
  label?: string;
  /** 색(예: text-icon-gray), 여백, 회전 같은 클래스. 색은 currentColor로 그린다. */
  className?: string;
}

// Figma 디자인 스타일(아이콘 > 사이즈): 14, 16, 18, 20, 24, 32, 40px. 24x24 키라인 기준.
// Figma에는 아이콘 컴포넌트 정의가 없어 쓰는 방식은 코드에서 정했다. 아이콘 그림은 PDS_asset 원본(@acme/icons)이다.
const sizeClasses: Record<IconSize, string> = {
  14: "size-3.5",
  16: "size-4",
  18: "size-4.5",
  20: "size-5",
  24: "size-6",
  32: "size-8",
  40: "size-10",
};

// 기준 그림: 24(키라인), 없으면 가장 큰 원본.
const baseOrder: readonly IconSize[] = [24, 40, 32, 20, 18, 16, 14];

function pickShape(icon: IconData, size: IconSize | undefined): IconShape {
  const exact = size === undefined ? undefined : icon[size];
  if (exact) return exact;
  for (const key of baseOrder) {
    const shape = icon[key];
    if (shape) return shape;
  }
  throw new Error("아이콘 데이터에 그림이 없다.");
}

/** PDS 아이콘. `@acme/icons`의 데이터를 그린다. */
export function Icon({ icon, size, label, className }: IconProps): React.JSX.Element {
  const shape = pickShape(icon, size);
  return (
    <svg
      aria-hidden={label ? undefined : true}
      aria-label={label}
      className={[size ? sizeClasses[size] : "", className].filter(Boolean).join(" ") || undefined}
      fill="none"
      role={label ? "img" : undefined}
      viewBox={shape.viewBox}
    >
      {shape.paths.map((path) => (
        <path
          clipRule={path.evenodd ? "evenodd" : undefined}
          d={path.d}
          fill="currentColor"
          fillRule={path.evenodd ? "evenodd" : undefined}
          key={path.d}
        />
      ))}
    </svg>
  );
}
