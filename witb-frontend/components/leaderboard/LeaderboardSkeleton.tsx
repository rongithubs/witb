export function LeaderboardSkeleton() {
  return (
    <div role="status" aria-label="Loading leaderboard">
      <div className="border-b border-rule pb-1.5">
        <div className="h-5 w-48 animate-pulse bg-muted" />
      </div>
      <div className="divide-y divide-border">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="flex animate-pulse gap-3 py-3">
            <div className="h-4 w-6 bg-muted" />
            <div className="flex-1 space-y-2">
              <div className="h-3 w-1/3 bg-muted" />
              <div className="h-3 w-2/3 bg-muted" />
              <div className="h-1 w-full bg-muted" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
