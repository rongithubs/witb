"use client";

import { useState } from "react";
import { useLeaderboardData } from "@/hooks/useLeaderboardData";
import {
  getAvailableCategories,
  getDisplayItems,
  MAJOR_CATEGORIES,
  validateLeaderboardData,
} from "@/lib/leaderboard-utils";
import {
  LeaderboardCard,
  LeaderboardTabs,
  LeaderboardHeader,
  LeaderboardSkeleton,
  LeaderboardFooter,
} from "@/components/leaderboard";
import { ErrorBoundary } from "@/components/ErrorBoundary";

export function ClubLeaderboard() {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const { leaderboardData, error, isLoading, refetch } = useLeaderboardData(3);

  // Validate data when it arrives
  const validatedData =
    leaderboardData && validateLeaderboardData(leaderboardData)
      ? leaderboardData
      : undefined;

  // Check for data corruption
  const hasInvalidData = leaderboardData && !validatedData;

  const availableCategories = getAvailableCategories(validatedData);
  const displayItems = getDisplayItems(
    validatedData,
    selectedCategory,
    MAJOR_CATEGORIES,
  );

  if (isLoading) {
    return <LeaderboardSkeleton />;
  }

  if (error) {
    return (
      <div>
        <LeaderboardHeader />
        <div className="py-4">
          <h3 className="text-sm font-semibold text-destructive">
            Failed to load leaderboard data
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {error.message || "Network error occurred"}
          </p>
          <button
            onClick={() => refetch()}
            className="mt-3 border border-rule px-3 py-1 text-sm font-medium hover:bg-foreground hover:text-background"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (hasInvalidData) {
    return (
      <div>
        <LeaderboardHeader />
        <div className="py-4">
          <h3 className="text-sm font-semibold text-foreground">
            Invalid data received
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            The server returned malformed data. Please try again.
          </p>
          <button
            onClick={() => refetch()}
            className="mt-3 border border-rule px-3 py-1 text-sm font-medium hover:bg-foreground hover:text-background"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!validatedData || displayItems.length === 0) {
    return (
      <div>
        <LeaderboardHeader />
        <p className="py-4 text-sm text-muted-foreground">
          No leaderboard data available
        </p>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <section data-testid="club-leaderboard">
        <div>
          <LeaderboardHeader />

          <LeaderboardTabs
            selectedCategory={selectedCategory}
            onCategoryChange={setSelectedCategory}
            availableCategories={availableCategories}
          >
            <ul className="tile divide-y divide-border px-4">
              {displayItems.map((item, index) => (
                <LeaderboardCard
                  key={`${item.brand}-${item.model}-${index}`}
                  item={item}
                  index={index}
                />
              ))}
            </ul>
          </LeaderboardTabs>

          <LeaderboardFooter leaderboardData={validatedData} />
        </div>
      </section>
    </ErrorBoundary>
  );
}
