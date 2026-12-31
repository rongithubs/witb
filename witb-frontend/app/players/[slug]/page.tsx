"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import PlayerPage from "@/components/player-page/PlayerPage";
import { usePlayerPage } from "@/hooks/usePlayerPage";

export default function PlayerRoute() {
  const { slug } = useParams<{ slug: string }>();
  const router = useRouter();
  const { player } = usePlayerPage(slug);

  useEffect(() => {
    if (player?.slug && player.slug !== decodeURIComponent(slug)) {
      router.replace(`/players/${player.slug}`);
    }
  }, [player?.slug, slug, router]);

  return <PlayerPage playerId={slug} />;
}
