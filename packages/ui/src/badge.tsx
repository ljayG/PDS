export type BadgeColor = "primary" | "information";

export interface BadgeProps {
  children: React.ReactNode;
  color?: BadgeColor;
  /** 여백, 정렬 같은 레이아웃용이다. 크기와 색은 props로 바꾼다. */
  className?: string;
}

// 값은 Figma PDS_v2 List item 안의 badge__labeling(type solid-pastel, size medium) 기준.
// 높이 24, 좌우 8, radius 6, 글자 label/small 15. List item 페이지에 보이는 primary, information 두 색만 만들었다.
// 다른 type, size, 색은 Badge 페이지를 확인한 뒤 추가한다.
const base =
  "inline-flex h-6 shrink-0 items-center whitespace-nowrap rounded-xsmall px-2 text-label-small";

const colors: Record<BadgeColor, string> = {
  primary: "bg-element-primary-lighter text-text-primary",
  information: "bg-element-information-lighter text-text-information",
};

/** 상태나 분류를 알리는 짧은 라벨(예: 오픈예정). 누를 수 없다. */
export function Badge({ children, color = "primary", className }: BadgeProps): React.JSX.Element {
  return (
    <span className={[base, colors[color], className].filter(Boolean).join(" ")}>{children}</span>
  );
}
