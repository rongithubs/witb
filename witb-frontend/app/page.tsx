"use client";

import { accountsEnabled } from "@/lib/features";
import Header from "@/components/ui/Header";
import TournamentWinnerWithBag from "@/components/TournamentWinnerWithBag";
import { ClubLeaderboard } from "@/components/ClubLeaderboard";
import { TopThreePodium } from "@/components/TopThreePodium";
import { BagChangeFeed } from "@/components/witb/BagChangeFeed";
import { useState } from "react";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { usePlayerSearch } from "@/hooks/usePlayerSearch";
import { usePagination } from "@/hooks/usePagination";
import { usePlayersData } from "@/hooks/usePlayersData";
import { PlayerTable } from "@/components/PlayerTable";
import { useAuth } from "@/providers/auth-provider";

export default function Home() {
  const [query, setQuery] = useState("");
  const { user } = useAuth();
  const { page, setPage } = usePagination();

  const { playersResponse, players, error, isLoading } = usePlayersData(
    page,
    "OGWR",
  );

  const filteredPlayers = usePlayerSearch(players, query);

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background">
        <Header onSearch={setQuery} />

        <main className="mx-auto max-w-screen-2xl px-4 pb-16 sm:px-6 lg:px-8">
          <section>
            <ErrorBoundary>
              <TournamentWinnerWithBag />
            </ErrorBoundary>
          </section>

          <ErrorBoundary>
            <TopThreePodium />
          </ErrorBoundary>

          <div className="mt-12 space-y-14 lg:grid lg:grid-cols-12 lg:gap-12 lg:space-y-0">
            <section className="lg:col-span-8 xl:col-span-9">
              <ErrorBoundary>
                <PlayerTable
                  players={filteredPlayers}
                  isLoading={isLoading}
                  error={error}
                  playersResponse={playersResponse}
                  page={page}
                  onPageChange={setPage}
                />
              </ErrorBoundary>
              {accountsEnabled() && !user && (
                <p className="mt-3 text-sm text-muted-foreground">
                  Sign in to mark the players you follow.
                </p>
              )}
            </section>

            <aside className="lg:col-span-4 xl:col-span-3">
              <div className="space-y-12 lg:sticky lg:top-20">
                <ErrorBoundary>
                  <ClubLeaderboard />
                </ErrorBoundary>
                <ErrorBoundary>
                  <BagChangeFeed limit={5} showViewAll />
                </ErrorBoundary>
              </div>
            </aside>
          </div>
        </main>
      </div>
    </ErrorBoundary>
  );
}
