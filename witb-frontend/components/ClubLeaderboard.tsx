"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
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
  BrandSharePanel,
} from "@/components/leaderboard";
import { ErrorBoundary } from "@/components/ErrorBoundary";

type View = "clubs" | "brands";

function ViewSwitch({ view, onChange }: { view: View; onChange: (view: View) => void }) {
  return (
    <div role="group" aria-label="Show" className="flex shrink-0 rounded-full bg-muted p-0.5">
      {(["clubs", "brands"] as const).map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={view === option}
          onClick={() => onChange(option)}
          className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors duration-150 motion-reduce:transition-none ${
            view === option ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
          }`}
        >
          {option === "clubs" ? "Clubs" : "Brands"}
        </button>
      ))}
    </div>
  );
}

function FitHeight({ children }: { children: ReactNode }) {
  const innerRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number | undefined>(undefined);

  useLayoutEffect(() => {
    const inner = innerRef.current;
    if (!inner || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => setHeight(inner.offsetHeight));
    observer.observe(inner);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      data-testid="club-usage-body"
      style={{ height }}
      className="overflow-hidden transition-[height] duration-300 ease-out motion-reduce:transition-none"
    >
      <div ref={innerRef}>{children}</div>
    </div>
  );
}

export function ClubLeaderboard() {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [view, setView] = useState<View>("clubs");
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
            leading={<ViewSwitch view={view} onChange={setView} />}
          >
            <FitHeight>
              {view === "clubs" ? (
                <ul className="divide-y divide-border">
                  {displayItems.map((item, index) => (
                    <LeaderboardCard
                      key={`${item.brand}-${item.model}-${index}`}
                      item={item}
                      index={index}
                    />
                  ))}
                </ul>
              ) : (
                <BrandSharePanel category={selectedCategory} />
              )}
            </FitHeight>
          </LeaderboardTabs>

          <LeaderboardFooter leaderboardData={validatedData} />
        </div>
      </section>
    </ErrorBoundary>
  );
}
