import type { Player } from "@/types/schemas";

/** The player page address, by name (/players/scottie-scheffler), or by id if no name link is known. */
export function playerPageHref(player: Pick<Player, "id" | "slug">): string {
  return `/players/${player.slug ?? player.id}`;
}
