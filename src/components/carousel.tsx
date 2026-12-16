"use client";

import { Children, useRef, useState, type ReactNode } from "react";

/** Swipeable row of board cards with a page control underneath (17:1923 + 17:2324). */
export function Carousel({ label, children }: { label: string; children: ReactNode }) {
  const slides = Children.toArray(children);
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  function onScroll() {
    const el = track.current;
    if (!el) return;
    const width = el.firstElementChild?.getBoundingClientRect().width ?? el.clientWidth;
    setIndex(Math.min(slides.length - 1, Math.round(el.scrollLeft / (width + 16))));
  }

  function goTo(i: number) {
    const el = track.current;
    const slide = el?.children[i] as HTMLElement | undefined;
    if (el && slide) el.scrollTo({ left: slide.offsetLeft - el.offsetLeft, behavior: "smooth" });
  }

  return (
    <div className="flex flex-col gap-3" role="region" aria-roledescription="carousel" aria-label={label}>
      <div
        ref={track}
        onScroll={onScroll}
        className="-mx-[26px] flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth scroll-px-[26px] px-[26px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {slides.map((slide, i) => (
          <div key={i} className="w-[calc(100%-20px)] max-w-[330px] shrink-0 snap-start" aria-roledescription="slide" aria-label={`${i + 1} of ${slides.length}`}>
            {slide}
          </div>
        ))}
      </div>
      <div className="flex justify-center">
        <div className="flex items-center gap-[9px] rounded-full bg-fairway/10 px-3 py-[7px]">
          {slides.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`Show board ${i + 1}`}
              aria-current={i === index}
              className={`size-[8px] rounded-full transition-colors ${i === index ? "bg-fairway" : "bg-fairway/30"}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
