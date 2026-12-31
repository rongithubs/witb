"use client";

import { useEffect, useState } from "react";

const STRIP = Array.from({ length: 30 }, (_, k) => k % 10);
const SPIN_SHAPE = "$0,000";

function Reel({ digit, order }: { digit: number | null; order: number }) {
  const [landed, setLanded] = useState(false);

  useEffect(() => {
    setLanded(false);
    if (digit === null) return;
    const timer = window.setTimeout(() => setLanded(true), 30);
    return () => window.clearTimeout(timer);
  }, [digit]);

  const style =
    digit === null
      ? { animation: `slot-roll ${0.42 + order * 0.07}s linear infinite` }
      : landed
        ? {
            transform: `translateY(-${20 + digit}em)`,
            transition: `transform ${0.9 + order * 0.12}s cubic-bezier(.15,.75,.25,1) ${order * 0.22}s`,
          }
        : { transform: "translateY(0em)" };

  return (
    <span className="inline-block h-[1em] w-[1ch] text-center" style={{ clipPath: "inset(0 -0.3em)" }}>
      <span data-reel className="block" style={style}>
        {STRIP.map((d, k) => (
          <span key={k} className="block h-[1em]">
            {d}
          </span>
        ))}
      </span>
    </span>
  );
}

function Reels({ text, spinning }: { text: string; spinning: boolean }) {
  let order = 0;
  return (
    <>
      {text.split("").map((char, k) =>
        /\d/.test(char) ? (
          <Reel key={k} digit={spinning ? null : Number(char)} order={order++} />
        ) : (
          <span key={k}>{char}</span>
        ),
      )}
    </>
  );
}

/** A number that spins like a slot machine while it loads, then lands digit by digit, left to right. */
export function SlotNumber({ text, isLoading }: { text: string; isLoading: boolean }) {
  const [hasSpun, setHasSpun] = useState(isLoading);

  useEffect(() => {
    if (isLoading) setHasSpun(true);
  }, [isLoading]);

  if (!isLoading && !hasSpun) return <>{text}</>;

  return (
    <>
      <span className="sr-only" aria-live="polite">
        {isLoading ? "Loading" : text}
      </span>
      <span aria-hidden="true" className="inline-flex tabular-nums motion-reduce:hidden">
        <Reels text={isLoading ? SPIN_SHAPE : text} spinning={isLoading} />
      </span>
      <span aria-hidden="true" className="hidden motion-reduce:inline">
        {isLoading ? "…" : text}
      </span>
    </>
  );
}
