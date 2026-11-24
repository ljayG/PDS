export type SegmentedControlType = "block" | "inline";

export interface SegmentedControlOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export { default as SegmentedControl } from "./segmented-control.vue";
