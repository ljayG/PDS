"use client";

import { useState } from "react";

export type ThumbnailRatio = "1:1" | "4:3" | "16:9" | "3:4";

export interface ThumbnailProps {
  /** 이미지 주소. 없거나 불러오지 못하면 빈 회색 박스를 보여 준다. */
  src?: string;
  /** 대체 텍스트(예: "2025년 신규 펀드상품 홍보 이미지"). 옆 글자가 같은 내용을 말하는 장식 이미지면 ""를 준다. */
  alt: string;
  /** 가로:세로 비율. 기본 1:1. 폭은 부모를 따르고 높이는 비율로 정해진다. */
  ratio?: ThumbnailRatio;
  /** 여백, 폭 같은 레이아웃용이다. 블록 요소라 보통 부모 폭을 채우고, flex 안에서는 폭(예: `w-30`)을 준다. */
  className?: string;
}

// 값은 Figma PDS_v2_leejw Thumbnail(11431:63433) 기준. variant는 비율(1:1, 4:3, 16:9)뿐이고 모서리는 직각이다.
// 가이드(같은 페이지)에 따라 폭은 부모를 따르고 비율을 유지하며, 이미지는 object-fit cover로 빈틈 없이 채운다(넘치는 부분은 잘린다).
// Figma 정의가 없어 정한 것(사용자 확인):
// - 가이드 글에만 있는 3:4(세로형)도 지원한다.
// - 이미지가 없거나 불러오지 못하면 Figma 더미의 면 색(surface-neutral-subtler)만 칠한 빈 박스를 보여 준다. 불러오는 동안에도 같은 색이 보인다.
// - 누르는 동작(원본 보기, 상세 이동)은 쓰는 쪽(Card, List 등)이 링크나 버튼으로 감싼다. 그래서 링크·버튼 안에 둘 수 있게 span으로 그린다.
const ratios: Record<ThumbnailRatio, string> = {
  "1:1": "aspect-square",
  "4:3": "aspect-4/3",
  "16:9": "aspect-video",
  "3:4": "aspect-3/4",
};

/** 이미지(비디오라면 대표 이미지)를 정해진 비율로 보여 준다(Figma Thumbnail). */
export function Thumbnail({ src, alt, ratio = "1:1", className }: ThumbnailProps): React.JSX.Element {
  // 불러오지 못한 주소를 기억한다. 주소가 바뀌면 다시 이미지를 시도한다(Avatar와 같은 방식).
  const [failedSrc, setFailedSrc] = useState<string>();
  // 빈 문자열도 이미지 없음으로 본다(React 19는 src=""를 빼고 그려 error가 나지 않는다).
  const showImage = Boolean(src) && src !== failedSrc;
  // 이미지가 없을 때도 대체 텍스트는 읽히게 한다. 장식(alt "")이면 숨긴다.
  let emptyProps: React.HTMLAttributes<HTMLSpanElement> | undefined;
  if (!showImage) emptyProps = alt ? { "aria-label": alt, role: "img" } : { "aria-hidden": true };

  return (
    <span
      className={["block overflow-hidden bg-surface-neutral-subtler", ratios[ratio], className]
        .filter(Boolean)
        .join(" ")}
      {...emptyProps}
    >
      {showImage ? (
        <img
          alt={alt}
          className="size-full object-cover"
          onError={() => {
            setFailedSrc(src);
          }}
          src={src}
        />
      ) : null}
    </span>
  );
}
