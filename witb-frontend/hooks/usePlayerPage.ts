import useSWR from "swr";
import { fetcher } from "@/lib/fetcher";
import type {
  BagChangesResponse,
  BagValueResponse,
  Player,
  PlayerResultsResponse,
} from "@/types/schemas";

export function usePlayerPage(playerId: string) {
  const player = useSWR<Player>(`/players/${playerId}`, fetcher);
  const results = useSWR<PlayerResultsResponse>(`/players/${playerId}/results?limit=5`, fetcher);
  const changes = useSWR<BagChangesResponse>(`/witb/changes?limit=20&player_id=${playerId}`, fetcher);
  const bagValue = useSWR<BagValueResponse>(`/players/${playerId}/bag-value`, fetcher, {
    revalidateOnFocus: false,
  });

  return {
    player: player.data,
    playerError: player.error,
    isLoadingPlayer: player.isLoading,
    results: results.data?.results ?? [],
    trackingSince: results.data?.tracking_since ?? null,
    isLoadingResults: results.isLoading,
    changes: changes.data?.changes ?? [],
    isLoadingChanges: changes.isLoading,
    bagValue: bagValue.data,
    bagValueError: bagValue.error,
    isLoadingBagValue: bagValue.isLoading,
  };
}
