import { useEffect, useRef, useState } from "react";

/** Near the top of the page the header always shows. */
export const ALWAYS_SHOW_ABOVE = 64;
const HIDE_AFTER_DOWN = 8;
const SHOW_AFTER_UP = 4;

/**
 * Decide whether the header should be hidden after the page scrolled from
 * `lastY` to `y`. Scrolling down hides it, a small scroll up brings it back.
 */
export function nextHeaderHidden(wasHidden: boolean, lastY: number, y: number): boolean {
  if (y <= ALWAYS_SHOW_ABOVE) return false;
  const delta = y - lastY;
  if (delta > HIDE_AFTER_DOWN) return true;
  if (delta < -SHOW_AFTER_UP) return false;
  return wasHidden;
}

export function useHideOnScroll(): boolean {
  const [hidden, setHidden] = useState(false);
  const lastY = useRef(0);

  useEffect(() => {
    let frame = 0;
    lastY.current = window.scrollY;
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        const y = window.scrollY;
        setHidden((wasHidden) => nextHeaderHidden(wasHidden, lastY.current, y));
        lastY.current = y;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return hidden;
}
