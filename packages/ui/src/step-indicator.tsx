export type StepIndicatorType = "simple" | "horizontal" | "vertical";

export interface StepItem {
  /** 단계 이름. simple에서는 화면에 보이지 않고 스크린리더만 읽는다. */
  title: string;
  /** 보조 설명(Figma Optional label). horizontal, vertical에서만 보인다. */
  description?: string;
  /** 주면 이 단계(원, 라벨, 뒤 선)가 링크가 된다. 상태와 상관없이 href를 준 단계만 링크다. 신뢰할 수 없는 값(사용자 입력, 외부 데이터)에서 온 주소는 쓰는 쪽에서 검증한다(javascript: 등). React 19는 javascript: 주소를 막지만 React 18은 그대로 렌더한다. */
  href?: string;
}

/** linkAs로 넘기는 링크 컴포넌트가 받는 props. a 태그, Next.js Link 등이 맞는다. */
export interface StepLinkProps {
  href: string;
  className?: string;
  children?: React.ReactNode;
  /** 현재 단계가 링크일 때 "step"이 온다. */
  "aria-current"?: "step";
}

export interface StepIndicatorProps {
  /** 단계 목록. 가이드는 3~7단계를 권한다. */
  steps: StepItem[];
  /** 현재 단계(1 이상). 앞은 완료, 뒤는 예정이다. 단계 수보다 크면 모두 완료로 본다. */
  current: number;
  /** simple은 숫자 원만, horizontal은 원 아래 라벨, vertical은 원 오른쪽 라벨. 기본 horizontal. */
  type?: StepIndicatorType;
  /** 무엇의 단계인지 알리는 이름. 기본 "진행 단계". */
  "aria-label"?: string;
  /** href를 준 단계를 그릴 링크 컴포넌트(예: Next.js Link). 기본 a 태그. */
  linkAs?: React.ElementType<StepLinkProps>;
  /** 여백, 정렬, 폭 같은 레이아웃용이다. */
  className?: string;
}

type StepState = "completion" | "ongoing" | "before";

// 값은 Figma PDS_v2_leejw step indicator(11431:61813) 기준.
// 원 20. 완료: element-primary-light 배경 + border-primary-light 1px, 가운데 8px 체크(element-primary, 선 1).
// 현재: element-primary 링(바깥 지름 20, 두께 1.7)과 가운데 점(지름 12.8). 예정: element-disabled.
// simple은 현재·예정 원에 숫자(13px, 현재 text-inverse-static, 예정 text-disabled-on)를 넣는다(현재는 채운 원).
// 연결선 1.2: 완료 단계 뒤는 element-primary, 나머지는 element-disabled. 원과 선 사이 8(simple은 4+2).
// horizontal: 단계가 폭을 똑같이 나눈다. 원과 라벨 사이 8, 제목(15px text-basic)과 설명(13px text-subtler) 사이 2.
// vertical: 원과 라벨 사이 12, 단계 높이 최소 64(라벨 아래 16). simple: 단계 폭 48.
// - 현재 숫자: Figma는 text/basic-inverse인데 다크에서 대비 3.47:1(13px 기준 4.5 미달)이라 다크에서도 흰색인
//   text-inverse-static을 쓴다(light는 같은 흰색, 다크 4.67:1). Button primary 글자와 같다.
// Figma 정의가 없어 정한 것(사용자 확인):
// - 기본은 표시 전용이다(가이드: 기본 클릭 불가). 현재 단계에 aria-current="step", 단계마다 상태를 숨긴 글자로 읽는다.
// - href를 준 단계는 상태와 상관없이 링크다(원·라벨·뒤 선을 감싼다). 모양은 바꾸지 않는다(포커스는 브라우저 기본 링).
//   linkAs로 라우터 링크를 넘길 수 있다.
// - simple도 완료 뒤 선을 element-primary로 둔다(Figma simple은 모두 회색, horizontal에 맞춤). 오른쪽 정렬은 하지 않는다.
// - 마지막 단계의 선은 자동으로 뺀다. 링·체크·선은 Figma 두께 그대로 SVG로 그린다.
// - 긴 라벨은 줄바꿈하고 단계 높이가 늘어난다.
const stateText: Record<StepState, string> = { completion: "완료", ongoing: "현재 단계", before: "예정" };

const CHECK_PATH = "M7.20028 1.39989L3.60028 6.39989L1.00028 4.19989";

function stateOf(step: number, current: number): StepState {
  if (step < current) return "completion";
  return step === current ? "ongoing" : "before";
}

function Marker({ state, number }: { state: StepState; number?: number }): React.JSX.Element {
  if (state === "completion") {
    return (
      <span className="flex size-5 shrink-0 items-center justify-center rounded-full border border-border-primary-light bg-element-primary-light">
        <svg className="size-2" fill="none" viewBox="0 0 8 8">
          <path className="stroke-element-primary" d={CHECK_PATH} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    );
  }
  if (number !== undefined) {
    const color =
      state === "ongoing" ? "bg-element-primary text-text-inverse-static" : "bg-element-disabled text-text-disabled-on";
    return (
      <span className={`flex size-5 shrink-0 items-center justify-center rounded-full text-label-xsmall ${color}`}>
        {number}
      </span>
    );
  }
  if (state === "ongoing") {
    return (
      <svg className="size-5 shrink-0" fill="none" viewBox="0 0 20 20">
        <circle className="stroke-element-primary" cx={10} cy={10} r={9.15} strokeWidth={1.7} />
        <circle className="fill-element-primary" cx={10} cy={10} r={6.4} />
      </svg>
    );
  }
  return <span className="size-5 shrink-0 rounded-full bg-element-disabled" />;
}

function Line({ active, vertical }: { active: boolean; vertical?: boolean }): React.JSX.Element {
  const color = active ? "stroke-element-primary" : "stroke-element-disabled";
  return vertical ? (
    // 높이를 내용(svg 기본 150)이 아닌 단계 높이에 맞추려고 부모(relative) 안에 꽉 채운다.
    <svg className="absolute inset-0 size-full" fill="none">
      <line className={color} strokeWidth={1.2} x1={1} x2={1} y1={0} y2="100%" />
    </svg>
  ) : (
    <svg className="h-0.5 w-full" fill="none">
      <line className={color} strokeWidth={1.2} x1={0} x2="100%" y1={1} y2={1} />
    </svg>
  );
}

function Labels({ title, description }: StepItem): React.JSX.Element {
  return (
    <span className="flex flex-col gap-0.5 break-words">
      <span className="text-body-small text-text-basic">{title}</span>
      {description ? <span className="text-body-xsmall text-text-subtler">{description}</span> : null}
    </span>
  );
}

/** 여러 단계로 나뉜 과정에서 현재 위치와 전체 진행을 보여 준다(Figma step indicator). */
export function StepIndicator({
  steps,
  current,
  type = "horizontal",
  "aria-label": ariaLabel = "진행 단계",
  linkAs: Link = "a",
  className,
}: StepIndicatorProps): React.JSX.Element {
  const count = steps.length;
  const listClass = {
    simple: "flex items-center",
    horizontal: "flex w-full",
    vertical: "flex flex-col",
  }[type];

  return (
    <ol
      aria-label={
        current > count ? `${ariaLabel}, 총 ${count}단계 모두 완료` : `${ariaLabel}, 총 ${count}단계 중 ${current}번째`
      }
      className={[listClass, className].filter(Boolean).join(" ")}
    >
      {steps.map((step, index) => {
        const position = index + 1;
        const state = stateOf(position, current);
        const last = position === count;
        const lineActive = state === "completion";
        const status = <span className="sr-only">{`${position}단계 ${stateText[state]}: `}</span>;

        // 단계 하나의 배치(layout)와 내용(content). 링크면 링크가, 아니면 span이 배치를 맡는다.
        let layout: string;
        let content: React.JSX.Element;
        if (type === "simple") {
          layout = last ? "flex" : "flex w-12";
          // Figma 그대로 원 뒤 6(4+2), 선 뒤 2라 좌우가 대칭이 아니다.
          content = (
            <>
              <span aria-hidden="true" className="flex flex-1 items-center gap-1">
                <Marker number={position} state={state} />
                {last ? null : (
                  <span className="flex-1 px-0.5">
                    <Line active={lineActive} />
                  </span>
                )}
              </span>
              <span className="sr-only">{`${position}단계 ${stateText[state]}: ${step.title}`}</span>
            </>
          );
        } else if (type === "vertical") {
          layout = last ? "flex flex-1 gap-3" : "flex min-h-16 flex-1 gap-3";
          content = (
            <>
              <span aria-hidden="true" className="flex w-5 shrink-0 flex-col items-center">
                <Marker state={state} />
                {last ? null : (
                  <span className="relative my-2 min-h-px w-0.5 flex-1">
                    <Line active={lineActive} vertical />
                  </span>
                )}
              </span>
              <span className={last ? "min-w-0 flex-1" : "min-w-0 flex-1 pb-4"}>
                {status}
                <Labels description={step.description} title={step.title} />
              </span>
            </>
          );
        } else {
          layout = "flex min-w-0 flex-1 flex-col gap-2";
          content = (
            <>
              <span aria-hidden="true" className="flex h-5 items-center">
                <Marker state={state} />
                {last ? null : (
                  <span className="min-w-px flex-1 px-2">
                    <Line active={lineActive} />
                  </span>
                )}
              </span>
              <span className="block">
                {status}
                <Labels description={step.description} title={step.title} />
              </span>
            </>
          );
        }

        // 현재 단계 표시는 링크면 링크에(포커스했을 때 읽히게), 아니면 li에 둔다.
        const currentStep = state === "ongoing" ? "step" : undefined;
        return (
          <li
            aria-current={step.href ? undefined : currentStep}
            className={type === "horizontal" ? "flex min-w-0 flex-1" : "flex"}
            key={position}
          >
            {step.href ? (
              <Link aria-current={currentStep} className={layout} href={step.href}>
                {content}
              </Link>
            ) : (
              <span className={layout}>{content}</span>
            )}
          </li>
        );
      })}
    </ol>
  );
}
