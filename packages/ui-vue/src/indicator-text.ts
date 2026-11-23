// IndicatorDot과 IndicatorNumber가 함께 쓰는 스크린리더 문구다(내부 조각, exports에 넣지 않는다).
export function positionText(count: number, current: number, label: string): string {
  return `${count}개 중 ${current}번째 ${label}`;
}
