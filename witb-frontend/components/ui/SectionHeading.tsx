import type { ReactNode } from "react";

type SectionHeadingProps = {
  title: string;
  as?: "h1" | "h2" | "h3";
  meta?: ReactNode;
  size?: "sm" | "lg";
};

/**
 * A wide, bold section title, catalog style.
 * `meta` sits on the right of the same line (a date, a count, a link).
 */
export function SectionHeading({
  title,
  as: Tag = "h2",
  meta,
  size = "sm",
}: SectionHeadingProps) {
  return (
    <div className="flex items-end justify-between gap-4 pb-3">
      <Tag
        style={{ fontStretch: "112%" }}
        className={`font-display font-bold leading-none text-foreground ${
          size === "lg" ? "text-4xl sm:text-5xl" : "text-xl"
        }`}
      >
        {title}
      </Tag>
      {meta && (
        <div className="shrink-0 pb-0.5 text-xs text-muted-foreground">
          {meta}
        </div>
      )}
    </div>
  );
}
