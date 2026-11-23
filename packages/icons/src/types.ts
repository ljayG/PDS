/** Figma 디자인 스타일(아이콘 > 사이즈)이 정한 아이콘 크기(px). */
export const iconSizes = [14, 16, 18, 20, 24, 32, 40] as const;

export type IconSize = (typeof iconSizes)[number];

/** 한 크기의 그림. evenodd는 Figma 원본의 fill-rule이 evenodd인 path다. */
export interface IconShape {
  viewBox: string;
  paths: readonly { d: string; evenodd?: boolean }[];
}

/**
 * 크기별 그림. 기준은 24(키라인)이고, 그 크기로 따로 그린 원본만 그 크기 키를 둔다.
 * 24가 없는 아이콘도 있어(chevronDown은 20/18/16) 어느 크기든 하나 이상 있으면 된다. 빈 객체는 허용하지 않는다
 * (Icon이 그릴 그림이 없어 오류를 던진다).
 */
export type IconData = {
  [K in IconSize]: Record<K, IconShape> & Partial<Record<Exclude<IconSize, K>, IconShape>>;
}[IconSize];
