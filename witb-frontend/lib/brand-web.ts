import type { BrandShareItem } from "@/types/schemas";

export type WebSpoke = { brand: string; share: number };

const OTHER = "Other";

/** Spokes for the brand web: the biggest brands, then one Other spoke for the rest, each as a share of all pieces. */
export function webSpokes(brands: BrandShareItem[], totalPieces: number, maxSpokes = 8): WebSpoke[] {
  if (totalPieces <= 0) return [];
  const named = brands.filter((item) => item.brand !== OTHER).sort((a, b) => b.count - a.count);
  const otherCount = brands.filter((item) => item.brand === OTHER).reduce((sum, item) => sum + item.count, 0);
  const fits = named.length + (otherCount > 0 ? 1 : 0) <= maxSpokes;
  const kept = fits ? named : named.slice(0, maxSpokes - 1);
  const rest = otherCount + named.slice(kept.length).reduce((sum, item) => sum + item.count, 0);
  const spokes = kept.map((item) => ({ brand: item.brand, share: item.count / totalPieces }));
  return rest > 0 ? [...spokes, { brand: OTHER, share: rest / totalPieces }] : spokes;
}
