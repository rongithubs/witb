import type { Player, WITBItem } from "@/types/schemas";

export type Medal = "gold" | "silver" | "bronze";

export type PodiumSpot = { medal: Medal; rank: number; player: Player };

const MEDALS: Medal[] = ["gold", "silver", "bronze"];
// Olympic podium: silver on the left, gold in the middle, bronze on the right
const DISPLAY_ORDER: Medal[] = ["silver", "gold", "bronze"];

export function getPodium(players: Player[]): PodiumSpot[] {
  const top = players
    .filter((p) => typeof p.ranking === "number")
    .sort((a, b) => (a.ranking as number) - (b.ranking as number))
    .slice(0, 3);

  const spots = top.map((player, i) => ({
    medal: MEDALS[i],
    rank: i + 1,
    player,
  }));

  return DISPLAY_ORDER.flatMap((medal) =>
    spots.filter((spot) => spot.medal === medal),
  );
}

export function getPrimaryBrand(items: WITBItem[]): string | null {
  if (items.length === 0) return null;
  const counts = new Map<string, number>();
  for (const item of items) {
    counts.set(item.brand, (counts.get(item.brand) ?? 0) + 1);
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1])[0][0];
}
