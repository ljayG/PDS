// Tabs(TabList, TabNav)와 TagList가 같이 쓰는 sticky 값. 내부 조각이라 exports, tsup에 등록하지 않는다.
// Figma 정의가 없어 정한 것: 고정되면 뒤 콘텐츠가 비치지 않게 배경(surface-elevated-01)만 깔고 그림자, 구분선은 넣지 않는다.
export const stickyClass = "sticky z-10 bg-surface-elevated-01";

export interface StickyProps {
  /** 스크롤로 화면 위에 닿으면 고정한다. 부모 요소가 보이는 동안만 고정된다. */
  sticky?: boolean;
  /** 고정될 위치(화면 위에서 px). 고정 헤더가 있으면 그 높이를 준다. 기본 0. */
  stickyTop?: number;
}
