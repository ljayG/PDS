import { forwardRef } from "react";

export type RadioSize = "large" | "medium";

interface RadioBaseProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size" | "type"> {
  /** 여백, 정렬 같은 레이아웃용이다. 크기와 색은 props로 바꾼다. 클래스 충돌은 정리하지 않아 같은 속성은 덮어쓸 수 없다. */
  className?: string;
  size?: RadioSize;
}

/**
 * 라벨(`children`)과 함께 쓰거나, 라벨 없이 단독으로 쓸 수 있다.
 * 단독일 때는 스크린리더가 읽을 이름이 필요하므로 `aria-label` 또는 `aria-labelledby`가 필수다.
 * 단독이면 위아래 여백이 없어 Figma의 radio_button__item과 같은 크기(large 24px, medium 20px)가 된다.
 */
export type RadioProps = RadioBaseProps &
  (
    | { children: React.ReactNode }
    | ({ children?: undefined } & (
        | { "aria-label": string }
        | { "aria-labelledby": string }
      ))
  );

// 값은 Figma PDS_v2 Radio button 기준 (large 24px, medium 20px, 라벨과 gap 8px).
// 같은 그룹은 네이티브 `name` 속성으로 묶는다(한 개만 선택, 방향키 이동은 브라우저가 처리).
// 입력 요소 자체를 스타일링(appearance-none)해서 브라우저 기본 포커스 링을 그대로 쓴다.
// 입력, 안쪽 점, 라벨 텍스트는 같은 그리드의 형제라서 peer-*로 상태를 전달할 수 있다.
// 선택 시 테두리 굵기(large 1.6px, medium 1.4px)는 Figma 값이며 대응하는 토큰이나 스케일이 없어 직접 적었다.
const input =
  "peer col-start-1 row-start-1 cursor-pointer appearance-none rounded-full border " +
  "border-element-neutral transition-colors duration-200 " +
  "enabled:checked:border-element-primary " +
  "disabled:cursor-not-allowed disabled:border-transparent disabled:bg-element-disabled";

// 안쪽 점은 입력 위에 겹쳐 그리고, 클릭은 입력이 받는다.
const dot =
  "pointer-events-none col-start-1 row-start-1 scale-0 place-self-center rounded-full opacity-0 " +
  "bg-element-primary transition duration-200 peer-checked:scale-100 peer-checked:opacity-100 " +
  "peer-disabled:bg-element-disabled-on";

const sizes: Record<
  RadioSize,
  { input: string; dot: string; label: string }
> = {
  large: {
    input: "size-6 enabled:checked:border-[1.6px]",
    dot: "size-3",
    label: "text-label-large",
  },
  medium: {
    input: "size-5 enabled:checked:border-[1.4px]",
    dot: "size-2.5",
    label: "text-label-medium",
  },
};

export const Radio = forwardRef<HTMLInputElement, RadioProps>(function Radio(
  { children, className, size = "large", ...other },
  ref,
): React.JSX.Element {
  const style = sizes[size];
  return (
    <label
      className={[
        "inline-grid grid-flow-col items-center justify-start gap-x-2 has-disabled:cursor-not-allowed",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <input
        className={[input, children ? "my-0.75" : "", style.input]
          .filter(Boolean)
          .join(" ")}
        ref={ref}
        type="radio"
        {...other}
      />
      <span aria-hidden="true" className={[dot, style.dot].join(" ")} />
      {children ? (
        <span
          className={[
            "col-start-2 row-start-1 text-text-bolder peer-disabled:text-text-disabled",
            style.label,
          ].join(" ")}
        >
          {children}
        </span>
      ) : null}
    </label>
  );
});

Radio.displayName = "Radio";
