"use client";

import { useId, useState } from "react";
import type { PlayerResult } from "@/types/schemas";

export type SeasonPoint = {
  result: PlayerResult;
  /** Finishing place as a number (T4 is 4); null for a missed cut or no finish */
  place: number | null;
  won: boolean;
};

/** This season's starts, oldest first, for the year of the latest saved start. */
export function seasonPoints(results: PlayerResult[]): SeasonPoint[] {
  const dated = results.filter((r) => r.start_date);
  if (dated.length === 0) return [];
  const year = dated.map((r) => r.start_date!.slice(0, 4)).sort().at(-1);
  return dated
    .filter((r) => r.start_date!.startsWith(year!))
    .sort((a, b) => a.start_date!.localeCompare(b.start_date!))
    .map((result) => {
      const place = Number.parseInt((result.position ?? "").replace(/^T/, ""), 10);
      return {
        result,
        place: Number.isFinite(place) && place > 0 ? place : null,
        won: result.position === "1",
      };
    });
}

const MONTH = (iso: string) =>
  new Date(`${iso.slice(0, 10)}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", timeZone: "UTC" });
const DAY = (iso: string) =>
  new Date(`${iso.slice(0, 10)}T00:00:00Z`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
const toPar = (n?: number | null) => (n === null || n === undefined ? "" : n === 0 ? "E" : n < 0 ? `−${-n}` : `+${n}`);
const CONDENSED = { fontStretch: "75%" } as const;

/** A soft curve through every point, as an SVG path (Catmull-Rom turned into cubic Béziers). */
export function smoothPath(xy: [number, number][]): string {
  if (xy.length < 2) return "";
  const f = (n: number) => Number(n.toFixed(1));
  const tension = 0.18;
  let d = `M${f(xy[0][0])},${f(xy[0][1])}`;
  for (let i = 0; i < xy.length - 1; i++) {
    const [p0, p1, p2, p3] = [xy[i - 1] ?? xy[i], xy[i], xy[i + 1], xy[i + 2] ?? xy[i + 1]];
    const c1 = [p1[0] + (p2[0] - p0[0]) * tension, p1[1] + (p2[1] - p0[1]) * tension];
    const c2 = [p2[0] - (p3[0] - p1[0]) * tension, p2[1] - (p3[1] - p1[1]) * tension];
    d += ` C${f(c1[0])},${f(c1[1])} ${f(c2[0])},${f(c2[1])} ${f(p2[0])},${f(p2[1])}`;
  }
  return d;
}

type ChartProps = {
  points: SeasonPoint[];
  selected: number;
  onSelect: (index: number) => void;
  onHover: (index: number | null) => void;
  width: number;
  height: number;
  className: string;
  blended?: boolean;
};

const FADE_IN_FROM_LEFT = {
  WebkitMaskImage: "linear-gradient(90deg, transparent 0, #000 14%)",
  maskImage: "linear-gradient(90deg, transparent 0, #000 14%)",
} as const;

function Chart({ points, selected, onSelect, onHover, width, height, className, blended = false }: ChartProps) {
  const glowId = useId();
  const left = blended ? 40 : 34;
  const right = blended ? 44 : 26;
  const top = blended ? 10 : 12;
  const bottom = blended ? 24 : 26;
  const worst = Math.min(70, Math.max(25, ...points.map((p) => p.place ?? 0)));
  const plotBottom = height - bottom - 16;
  const x = (i: number) => left + (points.length === 1 ? 0.5 : i / (points.length - 1)) * (width - left - right);
  const y = (place: number | null) =>
    place === null ? height - bottom - 2 : top + (Math.log(place) / Math.log(worst)) * (plotBottom - top);
  const ticks = [1, 2, 5, 10, 25, 50].filter((t) => t <= worst);
  const line = points
    .map((p, i) => (p.place === null ? null : `${x(i).toFixed(1)},${y(p.place).toFixed(1)}`))
    .filter(Boolean)
    .join(" ");
  const placed = points.flatMap((p, i): [number, number][] => (p.place === null ? [] : [[x(i), y(p.place)]]));
  const curve = blended ? smoothPath(placed) : "";
  const monthStarts = points
    .map((p, i) => ({ i, m: MONTH(p.result.start_date!) }))
    .filter((p, k, all) => k === 0 || p.m !== all[k - 1].m);

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className={className}
      style={blended ? FADE_IN_FROM_LEFT : undefined}
      onPointerLeave={(e) => e.pointerType === "mouse" && onHover(null)}
      role="group"
      aria-label="Finish in each start this season"
    >
      {blended ? (
        <>
          <defs>
            <linearGradient id={glowId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#d2a64a" stopOpacity={0.22} />
              <stop offset="1" stopColor="#d2a64a" stopOpacity={0} />
            </linearGradient>
          </defs>
          {[1, 10].map((t) => (
            <g key={t}>
              <line
                x1={left}
                x2={width - right}
                y1={y(t)}
                y2={y(t)}
                stroke="#fff"
                strokeOpacity={0.06}
                strokeDasharray="2 4"
              />
              <text x={width - 2} y={y(t) + 3.5} textAnchor="end" fontSize="10" fill="#b9d2c5" fillOpacity={0.7}>
                {t === 1 ? "1st" : "10th"}
              </text>
            </g>
          ))}
          <text x={width - 2} y={y(null) + 3.5} textAnchor="end" fontSize="10" fill="#b9d2c5" fillOpacity={0.7}>
            MC
          </text>
          {curve && (
            <>
              <path d={`${curve} L${placed.at(-1)![0]},${plotBottom} L${placed[0][0]},${plotBottom} Z`} fill={`url(#${glowId})`} />
              <path d={curve} fill="none" stroke="#d2a64a" strokeOpacity={0.85} strokeWidth={2} strokeLinecap="round" />
            </>
          )}
        </>
      ) : (
        <>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={left} x2={width - right} y1={y(t)} y2={y(t)} stroke="rgba(255,255,255,.08)" />
            <text x={left - 6} y={y(t) + 4} textAnchor="end" fontSize="10" fill="#b9d2c5">
              {t === 1 ? "1st" : t}
            </text>
          </g>
        ))}
        <text x={left - 6} y={y(null) + 4} textAnchor="end" fontSize="10" fill="#b9d2c5">
          MC
        </text>
        <polyline points={line} fill="none" stroke="#b9d2c5" strokeOpacity={0.7} strokeWidth={2} strokeLinejoin="round" />
        </>
      )}
      {points.map((p, i) => {
        const isSelected = i === selected;
        return (
          <g
            key={p.result.event_id}
            role="button"
            tabIndex={0}
            aria-pressed={isSelected}
            aria-label={`${p.result.event_name}, ${p.place === null ? "missed cut" : `finished ${p.result.position}`}`}
            className="cursor-pointer focus:outline-none [&:focus-visible>circle:last-child]:stroke-white"
            onPointerEnter={(e) => e.pointerType === "mouse" && onHover(i)}
            onClick={() => onSelect(i)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onSelect(i);
              }
            }}
          >
            <circle cx={x(i)} cy={y(p.place)} r={12} fill="transparent" />
            <circle
              cx={x(i)}
              cy={y(p.place)}
              r={p.won ? 6 : blended ? 3.5 : 4}
              fill={p.won ? "#d2a64a" : p.place === null ? "transparent" : "#fff"}
              stroke={isSelected ? "#fff" : p.place === null ? "#b9d2c5" : "none"}
              strokeWidth={2}
            />
          </g>
        );
      })}
      {monthStarts.map(({ i, m }) => (
        <text
          key={`${m}-${i}`}
          x={x(i)}
          y={height - 6}
          textAnchor="middle"
          fontSize="10"
          fill="#b9d2c5"
          fillOpacity={blended ? 0.6 : 1}
        >
          {m}
        </text>
      ))}
    </svg>
  );
}

/** A line of a player's finishes this season, 1st at the top, wins in gold. Hover a point to see the event, click or tap to keep it shown. */
export function SeasonFinishGraph({
  results,
  blended = false,
  className = "",
}: {
  results: PlayerResult[];
  /** The laptop version beside the player's name: no box, drawn on the name bar and fading in from the left */
  blended?: boolean;
  className?: string;
}) {
  const points = seasonPoints(results);
  const [pinned, setPinned] = useState<number | null>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  const inRange = (i: number | null) => (i !== null && i < points.length ? i : null);
  const selected = inRange(hovered) ?? inRange(pinned) ?? points.length - 1;
  const pin = (i: number) => setPinned((current) => (current === i ? null : i));
  if (points.length < 2) return null;

  const current = points[selected];
  const wins = points.filter((p) => p.won).length;
  const topTens = points.filter((p) => p.place !== null && p.place <= 10).length;
  const year = current.result.start_date!.slice(0, 4);
  const finish = current.won ? "Won" : current.place === null ? "MC" : current.result.position;
  const where = [current.result.course, DAY(current.result.start_date!)].filter(Boolean).join(", ");
  const stats = (
    <p className={`flex flex-wrap gap-x-4 text-xs text-[#b9d2c5] ${blended ? "" : "mt-1"}`}>
      <span>
        <b className="text-sm text-white">{points.length}</b> starts
      </span>
      <span>
        <b className="text-sm text-white">{wins}</b> {wins === 1 ? "win" : "wins"}
      </span>
      <span>
        <b className="text-sm text-white">{topTens}</b> top 10s
      </span>
    </p>
  );

  if (blended) {
    return (
      <section className={`text-white ${className}`}>
        <div className="flex flex-wrap items-baseline justify-end gap-x-4 gap-y-1">
          <h2 className="text-lg font-black italic leading-none text-[#b9d2c5]" style={CONDENSED}>
            {year} season
          </h2>
          {stats}
        </div>
        <Chart
          points={points}
          selected={selected}
          onSelect={pin}
          onHover={setHovered}
          width={380}
          height={140}
          className="mt-1.5 w-full overflow-visible"
          blended
        />
        <div aria-live="polite" className="mt-2 flex min-w-0 items-center justify-end gap-3 text-right">
          <span className="min-w-0">
            <span className="block truncate text-[13px] font-semibold">{current.result.event_name}</span>
            <span className="block truncate text-xs text-[#b9d2c5]">{where}</span>
          </span>
          <span className="text-[28px] font-black italic leading-none text-[#d2a64a]" style={CONDENSED}>
            {finish}
          </span>
          <span className="text-lg font-black italic" style={CONDENSED}>
            {toPar(current.result.to_par)}
          </span>
        </div>
      </section>
    );
  }

  return (
    <section className={`dark rounded-xl bg-[#15503c] p-4 text-white sm:p-6 ${className}`}>
      <h2 className="text-2xl font-black italic leading-none sm:text-3xl" style={CONDENSED}>
        {year} season
      </h2>
      {stats}
      <Chart points={points} selected={selected} onSelect={pin} onHover={setHovered} width={350} height={180} className="mt-2 w-full md:hidden" />
      <Chart points={points} selected={selected} onSelect={pin} onHover={setHovered} width={900} height={230} className="mt-3 hidden w-full md:block" />
      <div
        aria-live="polite"
        className="mt-3 grid grid-cols-[auto_1fr_auto] items-center gap-3 rounded-lg bg-[#0e3b2c] px-3 py-2"
      >
        <span className="min-w-12 text-center text-3xl font-black italic leading-none text-[#d2a64a]" style={CONDENSED}>
          {finish}
        </span>
        <span className="min-w-0">
          <span className="block truncate text-sm font-semibold">{current.result.event_name}</span>
          <span className="block truncate text-xs text-[#b9d2c5]">{where}</span>
        </span>
        <span className="text-xl font-black italic" style={CONDENSED}>
          {toPar(current.result.to_par)}
        </span>
      </div>
    </section>
  );
}
