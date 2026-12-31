"use client";

import { useEffect, useState } from "react";
import type { WebSpoke } from "@/lib/brand-web";

const SIZE = 300;
const CENTER = SIZE / 2;
const RADIUS = SIZE / 2 - 50;
const DURATION_MS = 800;

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

const wantsMotion = () =>
  typeof window !== "undefined" &&
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-reduced-motion: no-preference)").matches;

/** A spider web of brand share. Every point travels out from the middle at once, and the web follows. */
export function BrandWeb({ spokes }: { spokes: WebSpoke[] }) {
  const [progress, setProgress] = useState(() => (wantsMotion() ? 0 : 1));
  const shapeKey = spokes.map((s) => `${s.brand}:${s.share}`).join("|");

  useEffect(() => {
    if (!wantsMotion()) {
      setProgress(1);
      return;
    }
    let frame = 0;
    const start = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / DURATION_MS);
      setProgress(easeOut(t));
      if (t < 1) frame = requestAnimationFrame(step);
    };
    setProgress(0);
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [shapeKey]);

  if (spokes.length < 3) return null;

  const outer = Math.max(0.2, Math.ceil(Math.max(...spokes.map((s) => s.share)) * 10) / 10);
  const rings = Array.from({ length: Math.round(outer * 10) }, (_, i) => (i + 1) / 10);
  const at = (i: number, r: number): [number, number] => {
    const angle = -Math.PI / 2 + (i * 2 * Math.PI) / spokes.length;
    return [CENTER + Math.cos(angle) * r, CENTER + Math.sin(angle) * r];
  };
  const ring = (share: number) => spokes.map((_, i) => at(i, (RADIUS * share) / outer).join(",")).join(" ");
  const points = spokes.map((s, i) => at(i, ((RADIUS * s.share) / outer) * progress));
  const label = spokes.map((s) => `${s.brand} ${Math.round(s.share * 100)} percent`).join(", ");

  return (
    <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="mx-auto block h-auto w-full max-w-[300px]" role="img" aria-label={`Share of bag pieces by brand: ${label}`}>
      {rings.map((share) => (
        <polygon key={share} points={ring(share)} fill="none" className="stroke-border" />
      ))}
      {spokes.map((s, i) => {
        const [x, y] = at(i, RADIUS);
        return <line key={s.brand} x1={CENTER} y1={CENTER} x2={x} y2={y} className="stroke-border" strokeOpacity={0.5} />;
      })}
      {rings.map((share) => (
        <text key={share} x={CENTER + 3} y={CENTER - (RADIUS * share) / outer - 3} fontSize="9" className="fill-muted-foreground">
          {Math.round(share * 100)}%
        </text>
      ))}
      <polygon
        points={points.map((p) => p.join(",")).join(" ")}
        className="fill-flag/15 stroke-flag"
        strokeWidth={2}
        strokeLinejoin="round"
      />
      {points.map(([x, y], i) => (
        <g key={spokes[i].brand}>
          <line x1={CENTER} y1={CENTER} x2={x} y2={y} className="stroke-flag" strokeOpacity={0.55} strokeWidth={1.5} />
          <circle cx={x} cy={y} r={3} className="fill-flag" />
        </g>
      ))}
      {spokes.map((s, i) => {
        const [x, y] = at(i, RADIUS + 15);
        const anchor = Math.abs(x - CENTER) < 4 ? "middle" : x > CENTER ? "start" : "end";
        return (
          <text key={s.brand} x={x} y={y + 4} textAnchor={anchor} fontSize="11.5" fontWeight={600} className="fill-foreground">
            {s.brand}
          </text>
        );
      })}
    </svg>
  );
}
