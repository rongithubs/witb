type ClubShape = "driver" | "wood" | "hybrid" | "iron" | "wedge" | "putter" | "ball";

const SHAPES: Record<ClubShape, string> = {
  driver:
    "M14 38C14 22 40 13 70 15c26 2 38 10 36 21-2 10-26 14-56 13C28 48 14 46 14 38Z M96 19 112 3l4 4-14 16Z",
  wood:
    "M22 40c0-12 20-19 44-17 20 2 30 8 28 17-2 8-20 11-42 10-18-1-30-3-30-10Z M86 25 108 5l4 4-19 19Z",
  hybrid:
    "M26 42c0-10 16-17 36-16 18 1 28 6 27 15-1 8-17 11-35 10-16-1-28-2-28-9Z M80 27 106 5l4 4-24 22Z",
  iron: "M20 32 92 23l12 4 2 22-82 5c-6-3-7-11-4-22Z M92 23 110 3l4 3-14 20Z",
  wedge: "M22 26 90 21l16 4 1 25-84 4c-6-4-7-16-1-28Z M90 21 108 2l4 3-15 19Z",
  putter: "M14 38h88v11H14Z M58 38 74 4l4 2-14 32Z",
  ball: "M60 10a20 20 0 1 0 0.01 0Z",
};

function shapeFor(category: string): ClubShape {
  const c = category.toLowerCase();
  if (c.includes("driver")) return "driver";
  if (c.includes("wood")) return "wood";
  if (c.includes("hybrid") || c.includes("utility")) return "hybrid";
  if (c.includes("wedge") || /\b(sw|lw|gw|aw)\b/.test(c)) return "wedge";
  if (c.includes("putter")) return "putter";
  if (c.includes("ball")) return "ball";
  return "iron";
}

/**
 * A plain outline of the club type, shown where no photo of the club exists yet.
 */
export function ClubSilhouette({
  category,
  className = "",
}: {
  category: string;
  className?: string;
}) {
  const shape = shapeFor(category);
  return (
    <svg
      viewBox="0 0 120 60"
      className={className}
      role="img"
      aria-label={`${category} outline`}
    >
      <path d={SHAPES[shape]} fill="currentColor" fillRule="evenodd" />
      {shape === "ball" &&
        [
          [52, 22],
          [62, 18],
          [70, 26],
          [56, 32],
          [66, 36],
          [50, 40],
        ].map(([cx, cy]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="2.2" className="fill-card" />
        ))}
    </svg>
  );
}
