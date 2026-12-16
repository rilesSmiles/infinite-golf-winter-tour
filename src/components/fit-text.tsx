"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";

/**
 * A heading that never breaks a word in half: if its longest word is wider than the
 * screen, the font size steps down until it fits (never below `min`).
 */
export function FitHeading({ children, className = "", max = 40, min = 18 }: { children: ReactNode; className?: string; max?: number; min?: number }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => {
      let size = max;
      el.style.fontSize = `${size}px`;
      while (el.scrollWidth > el.clientWidth + 1 && size > min) {
        size -= 1;
        el.style.fontSize = `${size}px`;
      }
    };
    fit();
    document.fonts?.ready.then(fit);
    const ro = new ResizeObserver(fit);
    ro.observe(el.parentElement ?? el);
    return () => ro.disconnect();
  }, [children, max, min]);
  return (
    <h1 ref={ref} style={{ fontSize: max, overflowWrap: "normal", wordBreak: "normal", hyphens: "none" }} className={className}>
      {children}
    </h1>
  );
}
