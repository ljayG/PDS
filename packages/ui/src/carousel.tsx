"use client";

import { arrowLeft, arrowRight, play, stop } from "@acme/icons";
import { Children, useEffect, useRef, useState } from "react";
import { A11y, Autoplay } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperClass } from "swiper/types";
import { ButtonIcon } from "./button-icon";
import { Icon } from "./icon";
import { IndicatorDot, IndicatorNumber } from "./indicator";

export type CarouselIndicator = "dot" | "number" | "none";

export interface CarouselProps {
  /** 슬라이드. 자식 하나가 슬라이드 하나다. */
  children: React.ReactNode;
  /** 무엇을 넘겨 보는지 알리는 이름(예: "이벤트 배너"). */
  "aria-label": string;
  /** dot은 슬라이드 아래 가운데, number는 슬라이드 오른쪽 아래 위에 둔다. 기본 dot. */
  indicator?: CarouselIndicator;
  /** 슬라이드 양옆에 이전·다음 버튼을 둔다. 기본 false. */
  arrows?: boolean;
  /** 자동으로 넘긴다. true면 5초, 숫자면 그 간격(ms). 재생·정지 버튼이 함께 생긴다. 기본 false. */
  autoplay?: boolean | number;
  /**
   * 다음 슬라이드가 옆에 걸쳐 보이게 한다(Figma 샘플: 슬라이드 간격 24). 이때 슬라이드 폭은 자식이 정한다.
   * 기본 false(한 장씩 전체 폭).
   */
  peek?: boolean;
  /** 여백, 정렬, 폭 같은 레이아웃용이다. */
  className?: string;
}

// Swiper(swiper/react)로 넘기고 Indicator, ButtonIcon으로 조작한다. 쓰는 쪽에서 "swiper/css"를 한 번 가져와야 한다.
// Figma(PDS_v2_leejw indicator 11431:60093) 기준: 점형은 슬라이드 아래 간격 24에 가운데, 숫자형은 이미지 위 오른쪽 아래.
// 화살표·재생·정지는 button__icon(48, 테두리 원형) = ButtonIcon outlined large.
// Figma 정의가 없어 정한 것(사용자 확인):
// - 끝에서 처음으로 이어진다(loop). 그래서 화살표는 항상 누를 수 있다. 슬라이드가 1장이면 넘기기와 조작 버튼을 모두 끈다.
// - 화살표는 슬라이드 양옆 가운데에 올린다. Figma 버튼 배경이 투명이라 이미지 위에서 보이도록 action-default 원을 깐다.
// - 숫자형은 오른쪽·아래 16 떨어뜨린다(Figma 샘플은 아래 16, 오른쪽 56인데 같은 자리의 점형 기준으로 보여 16으로 맞췄다).
// - 자동 재생은 마우스를 올리면 잠시 멈추고, 사용자가 넘기거나 정지를 누르면 멈춘다. 재생·정지 버튼은 아래 줄에 둔다.
//   OS 동작 줄이기면 멈춘 채로 시작한다.
// - 한 장씩 보는 화면(peek 아님)에서 다른 슬라이드로 갈 키보드 수단(화살표나 점)이 있으면, 보이지 않는 슬라이드에 inert를
//   걸어 Tab과 스크린리더가 들어가지 않게 한다. 수단이 없으면(숫자형만, 화살표 없음) 슬라이드 안 요소로 Tab해 넘어가는 것이
//   유일한 길이라 걸지 않는다. React 18과 19의 inert prop 처리가 달라 DOM에 직접 단다.
const DEFAULT_DELAY = 5000;

/** 슬라이드를 넘겨 보는 영역(swiper). 쓰는 쪽에서 "swiper/css"를 한 번 가져와야 한다. */
export function Carousel({
  children,
  "aria-label": ariaLabel,
  indicator = "dot",
  arrows = false,
  autoplay = false,
  peek = false,
  className,
}: CarouselProps): React.JSX.Element {
  const slides = Children.toArray(children);
  const swiperRef = useRef<SwiperClass | null>(null);
  const [current, setCurrent] = useState(1);
  // 슬라이드가 2장 이상일 때만 넘긴다(1장이면 swiper가 loop를 끄고 경고한다).
  const multiple = slides.length > 1;
  const autoplayOn = multiple && autoplay !== false;
  const [playing, setPlaying] = useState(autoplayOn);
  const delay = typeof autoplay === "number" ? autoplay : DEFAULT_DELAY;

  const arrowButton = (direction: "prev" | "next"): React.JSX.Element => (
    <span
      className={[
        "absolute top-1/2 z-10 -translate-y-1/2 rounded-full bg-action-default",
        direction === "prev" ? "left-4" : "right-4",
      ].join(" ")}
    >
      <ButtonIcon
        aria-label={direction === "prev" ? "이전 슬라이드" : "다음 슬라이드"}
        onClick={() => {
          if (direction === "prev") swiperRef.current?.slidePrev();
          else swiperRef.current?.slideNext();
        }}
        variant="outlined"
      >
        <Icon icon={direction === "prev" ? arrowLeft : arrowRight} />
      </ButtonIcon>
    </span>
  );

  const showDots = multiple && indicator === "dot";
  const hideInactive = multiple && !peek && (arrows || showDots);
  // 활성 슬라이드는 클래스 대신 activeIndex로 고른다(slideChange 시점에는 클래스가 아직 바뀌기 전이다).
  // 포커스가 들어 있는 슬라이드는 걸지 않는다(마우스로 누른 뒤 자동 재생이나 스와이프로 넘어가도 포커스가 body로
  // 떨어지지 않게). 포커스가 나간 뒤 다음 맞춤에서 걸린다.
  const syncInert = (swiper: SwiperClass): void => {
    swiper.slides.forEach((slide, index) => {
      const hide = hideInactive && index !== swiper.activeIndex && !slide.contains(document.activeElement);
      slide.toggleAttribute("inert", hide);
    });
  };
  // swiper 이벤트가 없는 변경(화살표·인디케이터·peek, 슬라이드 수)에도 다시 맞춘다.
  useEffect(() => {
    if (swiperRef.current) syncInert(swiperRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- syncInert는 hideInactive만 읽는다.
  }, [hideInactive, slides.length]);
  const showBottom = showDots || autoplayOn;

  return (
    // 키보드 포커스가 캐러셀 바깥에서 안으로 들어오면 자동 재생을 멈춘다(APG Carousel). 다시 켜는 건 재생 버튼으로만 한다.
    // 안에서 옮겨 다니는 포커스는 무시한다(재생을 다시 켠 뒤 점·화살표로 Tab해도 계속 재생).
    // 마우스 클릭 포커스는 제외한다(정지 버튼을 누를 때 포커스로 먼저 멈춰 클릭이 재생으로 바뀌는 것을 막는다).
    <section
      aria-label={ariaLabel}
      aria-roledescription="캐러셀"
      className={className}
      onFocus={(event) => {
        const fromOutside = !event.currentTarget.contains(event.relatedTarget as Node | null);
        if (autoplayOn && fromOutside && event.target.matches(":focus-visible")) swiperRef.current?.autoplay.stop();
      }}
    >
      <div className="relative">
        <Swiper
          a11y={{
            containerMessage: null,
            itemRoleDescriptionMessage: "슬라이드",
            slideLabelMessage: "{{index}} / {{slidesLength}}",
          }}
          allowTouchMove={multiple}
          // swiper 기본값(disableOnInteraction: false)은 넘겨도 다시 재생한다. 넘기면 멈추게 한다.
          autoplay={autoplayOn ? { delay, disableOnInteraction: true, pauseOnMouseEnter: true } : false}
          loop={multiple}
          modules={[A11y, Autoplay]}
          onAfterInit={syncInert}
          onAutoplayStart={() => {
            setPlaying(true);
          }}
          onAutoplayStop={() => {
            setPlaying(false);
          }}
          onRealIndexChange={(swiper) => {
            setCurrent(swiper.realIndex + 1);
          }}
          onSlideChange={syncInert}
          onSwiper={(swiper) => {
            swiperRef.current = swiper;
            if (autoplayOn && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
              swiper.autoplay.stop();
            }
          }}
          // 안전장치: 전환이 끝난 최종 activeIndex로 한 번 더 맞춘다.
          onTransitionEnd={syncInert}
          slidesPerView={peek ? "auto" : 1}
          spaceBetween={peek ? 24 : 0}
        >
          {slides.map((slide, index) => (
            // eslint-disable-next-line react/no-array-index-key -- 순서가 곧 정체성이다.
            <SwiperSlide className={peek ? "w-auto!" : undefined} key={index}>
              {slide}
            </SwiperSlide>
          ))}
        </Swiper>
        {multiple && arrows ? arrowButton("prev") : null}
        {multiple && arrows ? arrowButton("next") : null}
        {multiple && indicator === "number" ? (
          <IndicatorNumber className="absolute right-4 bottom-4 z-10" count={slides.length} current={current} />
        ) : null}
      </div>
      {showBottom ? (
        <div className="mt-6 flex items-center justify-center gap-2">
          {showDots ? (
            <IndicatorDot
              count={slides.length}
              current={current}
              onSelect={(position) => {
                swiperRef.current?.slideToLoop(position - 1);
              }}
            />
          ) : null}
          {autoplayOn ? (
            <ButtonIcon
              aria-label={playing ? "자동 재생 정지" : "자동 재생 시작"}
              onClick={() => {
                if (playing) swiperRef.current?.autoplay.stop();
                else swiperRef.current?.autoplay.start();
              }}
              variant="outlined"
            >
              <Icon icon={playing ? stop : play} />
            </ButtonIcon>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
