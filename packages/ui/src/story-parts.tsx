// 스토리에서만 쓰는 자리표시 조각. 컴포넌트가 아니며 exports, tsup에 등록하지 않는다.

/** 원형 이미지 자리(Figma image/dummy avatar). 이미지 슬롯이 크기를 맞춘다. */
export const avatar = (
  <span className="block border border-border-neutral-light bg-surface-neutral-subtler" />
);

/**
 * 라벨 아이콘 자리. Figma icon/certified 에셋을 받지 않아 임의로 그린 방패 모양이다
 * (TextField의 자물쇠 아이콘과는 다르다). 실제 아이콘은 쓰는 쪽에서 넣는다.
 */
export function CertifiedIcon(): React.JSX.Element {
  return (
    <svg
      className="text-icon-primary"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      viewBox="0 0 20 20"
    >
      <path d="M10 2.5 16 5v4.5c0 3.6-2.6 6.6-6 8-3.4-1.4-6-4.4-6-8V5l6-2.5Z" />
      <path d="m7.2 10 2 2 3.6-3.8" />
    </svg>
  );
}
