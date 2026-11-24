import { inject } from "vue";
import type { InjectionKey } from "vue";
import type { ChipIndicator, ChipSize } from "./chip";

// ChipGroup이 Chip, ChipCard에 나눠 주는 선택 상태. 내부 조각이다(exports에 넣지 않는다).
// React(chip.tsx)의 ChipGroupContext와 같다. Vue에서는 provide/inject로 나눈다.
// 값은 getter로 만들어 그룹 props나 v-model이 바뀌면 칩이 다시 그려진다(값을 복사해 두면 반응형이 끊긴다).

export interface ChipGroupContext {
  readonly multi: boolean;
  readonly name: string;
  readonly size: ChipSize;
  readonly indicator: ChipIndicator;
  readonly disabled: boolean;
  isSelected: (value: string) => boolean;
  toggle: (value: string) => void;
}

export const chipGroupKey: InjectionKey<ChipGroupContext> = Symbol("ChipGroup");

/** 칩이 그룹 상태를 받는다. ChipGroup 밖에서 쓰면 오류를 낸다(React와 같다). */
export function useChipGroup(component: string): ChipGroupContext {
  const group = inject(chipGroupKey, null);
  if (!group) throw new Error(`${component}는 ChipGroup 안에서 써야 한다.`);
  return group;
}

// Chip, ChipCard가 같이 쓰는 input 클래스. 투명한 네이티브 input(radio, checkbox)을 칩 전체에 겹쳐 둔다.
// 클릭, 키보드, 스크린리더는 input이 받고, 브라우저 기본 포커스 링이 칩 테두리를 따라 그려진다.
export const chipInputBase = "absolute inset-0 cursor-pointer appearance-none disabled:cursor-not-allowed";
