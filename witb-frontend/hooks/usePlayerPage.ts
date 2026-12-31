import useSWR from "swr";
import { fetcher } from "@/lib/fetcher";
import type {
  BagChangesResponse,
  BagValueResponse,
  Player,
  PlayerResultsResponse,
} from "@/types/schemas";

/** Loads a player page from its link (name or id), then the parts that need the player's id. */
export function usePlayerPage(playerRef: string) {
  const player = useSWR<Player>(`/players/${playerRef}`, fetcher);
  const id = player.data?.id;
  const results = useSWR<PlayerResultsResponse>(id ? `/players/${id}/results?limit=60` : null, fetcher);
  const changes = useSWR<BagChangesResponse>(id ? `/witb/changes?limit=20&player_id=${id}` : null, fetcher);
  const bagValue = useSWR<BagValueResponse>(id ? `/players/${id}/bag-value` : null, fetcher, {
    revalidateOnFocus: false,
  });

  return {
    player: player.data,
    playerError: player.error,
    isLoadingPlayer: player.isLoading,
    results: results.data?.results ?? [],
    trackingSince: results.data?.tracking_since ?? null,
    isLoadingResults: !id || results.isLoading,
    changes: changes.data?.changes ?? [],
    isLoadingChanges: !id || changes.isLoading,
    bagValue: bagValue.data,
    bagValueError: bagValue.error,
    isLoadingBagValue: !id || bagValue.isLoading,
  };
}
