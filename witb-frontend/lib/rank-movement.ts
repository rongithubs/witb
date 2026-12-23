export type RankMovement =
  | { kind: "up"; places: number }
  | { kind: "down"; places: number }
  | { kind: "new" };

/**
 * How a player's world ranking moved since last week's refresh.
 * Returns null when there is nothing to show: unranked, unchanged, or no
 * rank history yet (previous rank absent rather than null).
 */
export function getRankMovement(
  ranking: number | null | undefined,
  previousRanking: number | null | undefined,
): RankMovement | null {
  if (ranking == null || previousRanking === undefined) return null;
  if (previousRanking === null) return { kind: "new" };
  const places = previousRanking - ranking;
  if (places > 0) return { kind: "up", places };
  if (places < 0) return { kind: "down", places: -places };
  return null;
}
