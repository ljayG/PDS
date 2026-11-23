export type BadgeLabelType = "outline" | "solid" | "solid-pastel";
export type BadgeColor =
  | "primary"
  | "secondary"
  | "tertiary"
  | "point"
  | "danger"
  | "warning"
  | "success"
  | "info";
export type BadgeSize = "large" | "medium";
/** 라벨 배지(outline, solid, solid-pastel)와 알림 배지(dot, count, status). */
export type BadgeType = BadgeLabelType | "dot" | "count" | "status";

export { default as Badge } from "./badge.vue";
