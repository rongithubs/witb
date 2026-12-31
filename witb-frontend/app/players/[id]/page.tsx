"use client";

import { useParams } from "next/navigation";
import PlayerPage from "@/components/player-page/PlayerPage";

export default function PlayerRoute() {
  const { id } = useParams<{ id: string }>();
  return <PlayerPage playerId={id} />;
}
