// Calendar, DatePicker가 함께 쓰는 날짜 계산. exports에 등록하지 않는 내부 모듈이다.
// 날짜는 시간대 문제를 피하려고 "YYYY-MM-DD" 문자열로 다룬다. 0을 채운 형식이라 문자열 비교가 날짜 순서와 같다.

/** 기간 선택 값. 시작만 고른 상태면 `end`가 없다. */
export interface DateRange {
  start?: string;
  end?: string;
}

// tsup의 d.ts 빌드가 ES2017 이전 lib을 써서 padStart 대신 직접 채운다.
export const pad = (n: number): string => `${n < 10 ? "0" : ""}${n}`;

/** 로컬 시간 기준 Date를 "YYYY-MM-DD"로. */
export function toDateString(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** "YYYY-MM-DD"에서 년, 월(1~12)을 꺼낸다. */
export function parseMonth(value: string): { year: number; month: number } {
  const [year, month] = value.split("-").map(Number);
  return { year, month };
}

/** "YYYY-MM-DD" → "YYYY.MM.DD" (필드 표시용). */
export function formatDate(value: string): string {
  return value.split("-").join(".");
}

/** 달력 한 달을 주 단위로(일요일 시작, 6주 x 7일). 앞뒤 달 날짜도 채운다. */
export function monthDays(year: number, month: number): Date[][] {
  const offset = 1 - new Date(year, month - 1, 1).getDay();
  return Array.from({ length: 6 }, (_, week) =>
    Array.from({ length: 7 }, (__, day) => new Date(year, month - 1, offset + week * 7 + day)),
  );
}
