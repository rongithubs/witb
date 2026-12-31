"use client";

import { useState } from "react";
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

type ChartProps = {
  points: SeasonPoint[];
  selected: number;
  onSelect: (index: number) => void;
  width: number;
  height: number;
  className: string;
};

function Chart({ points, selected, onSelect, width, height, className }: ChartProps) {
  const left = 34;
  const right = 10;
  const top = 12;
  const bottom = 26;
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
  const monthStarts = points
    .map((p, i) => ({ i, m: MONTH(p.result.start_date!) }))
    .filter((p, k, all) => k === 0 || p.m !== all[k - 1].m);

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className={className} role="group" aria-label="Finish in each start this season">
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
              r={p.won ? 6 : 4}
              fill={p.won ? "#d2a64a" : p.place === null ? "transparent" : "#fff"}
              stroke={isSelected ? "#fff" : p.place === null ? "#b9d2c5" : "none"}
              strokeWidth={2}
            />
          </g>
        );
      })}
      {monthStarts.map(({ i, m }) => (
        <text key={`${m}-${i}`} x={x(i)} y={height - 6} textAnchor="middle" fontSize="10" fill="#b9d2c5">
          {m}
        </text>
      ))}
    </svg>
  );
}

/** A line of a player's finishes this season, 1st at the top, wins in gold. Tap a point for the event. */
export function SeasonFinishGraph({
  results,
  compact = false,
  className = "",
}: {
  results: PlayerResult[];
  /** A smaller single chart for the laptop header, beside the player's name */
  compact?: boolean;
  className?: string;
}) {
  const points = seasonPoints(results);
  const [picked, setSelected] = useState<number | null>(null);
  const selected = picked !== null && picked < points.length ? picked : points.length - 1;
  if (points.length < 2) return null;

  const current = points[selected];
  const wins = points.filter((p) => p.won).length;
  const topTens = points.filter((p) => p.place !== null && p.place <= 10).length;
  const year = current.result.start_date!.slice(0, 4);

  return (
    <section className={`dark rounded-xl bg-[#15503c] p-4 text-white ${compact ? "" : "sm:p-6"} ${className}`}>
      <h2 className={`font-black italic leading-none ${compact ? "text-xl" : "text-2xl sm:text-3xl"}`} style={CONDENSED}>
        {year} season
      </h2>
      <p className="mt-1 flex flex-wrap gap-x-4 text-xs text-[#b9d2c5]">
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
      {compact ? (
        <Chart points={points} selected={selected} onSelect={setSelected} width={440} height={170} className="mt-2 w-full" />
      ) : (
        <>
          <Chart points={points} selected={selected} onSelect={setSelected} width={350} height={180} className="mt-2 w-full md:hidden" />
          <Chart points={points} selected={selected} onSelect={setSelected} width={900} height={230} className="mt-3 hidden w-full md:block" />
        </>
      )}
      <div
        aria-live="polite"
        className="mt-3 grid grid-cols-[auto_1fr_auto] items-center gap-3 rounded-lg bg-[#0e3b2c] px-3 py-2"
      >
        <span className="min-w-12 text-center text-3xl font-black italic leading-none text-[#d2a64a]" style={CONDENSED}>
          {current.won ? "Won" : current.place === null ? "MC" : current.result.position}
        </span>
        <span className="min-w-0">
          <span className="block truncate text-sm font-semibold">{current.result.event_name}</span>
          <span className="block truncate text-xs text-[#b9d2c5]">
            {[current.result.course, DAY(current.result.start_date!)].filter(Boolean).join(", ")}
          </span>
        </span>
        <span className="text-xl font-black italic" style={CONDENSED}>
          {toPar(current.result.to_par)}
        </span>
      </div>
    </section>
  );
}
