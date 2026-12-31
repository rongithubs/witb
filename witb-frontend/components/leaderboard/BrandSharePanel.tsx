"use client";

import { useBrandShare } from "@/hooks/useBrandShare";
import { webSpokes } from "@/lib/brand-web";
import { BrandWeb } from "@/components/leaderboard/BrandWeb";

/** The Brands side of the club usage card: a spider web of brand share and each brand's percentage. */
export function BrandSharePanel({ category }: { category: string }) {
  const { brandShare, error, isLoading } = useBrandShare(category);

  if (isLoading) {
    return <p className="py-6 text-sm text-muted-foreground">Loading brands…</p>;
  }
  if (error || !brandShare) {
    return <p className="py-6 text-sm text-destructive">Couldn&apos;t load the brand split. Try again in a moment.</p>;
  }

  const spokes = webSpokes(brandShare.brands, brandShare.total_pieces);
  if (spokes.length < 3) {
    return <p className="py-6 text-sm text-muted-foreground">Not enough brands here to draw a web.</p>;
  }

  return (
    <div className="pb-3 pt-2">
      <BrandWeb spokes={spokes} />
      <ul className="mt-1 grid grid-cols-2 gap-x-4 text-xs">
        {spokes.map((s) => (
          <li key={s.brand} className="flex justify-between gap-2 border-b border-border py-1">
            <span className="truncate">{s.brand}</span>
            <span className="figures font-bold">{Math.round(s.share * 100)}%</span>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-xs text-muted-foreground">
        Share of every club, ball and putter in {brandShare.total_bags} bags. Grips left out.
      </p>
    </div>
  );
}
